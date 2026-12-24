'use strict';
// Payments with the VNPay sandbox (R3, R4, R8). Contract: docs/api/06-payments.md.
const express = require('express');
const db = require('../../db');
const config = require('../../config/env');
const { AppError } = require('../../errors');
const { requireAuth, requireRole } = require('../../middleware/auth');
const { validateBody } = require('../../middleware/validate');
const bookings = require('../bookings/service');
const { planBookingWork } = require('../jobs/work');
const { readGallery } = require('../gallery/state');
const vnpay = require('./vnpay');

const router = express.Router();
const customer = [requireAuth, requireRole('customer')];

const session = (p) => ({
  id: p.id,
  bookingId: p.booking_id,
  kind: p.kind,
  amount: p.amount,
  currency: p.currency,
  status: p.status,
  targetUrl: p.gateway_url,
  gatewayUrl: p.gateway_url,
  returnUrl: `/payments/result/${encodeURIComponent(p.id)}`,
  failureCode: p.failure_code,
});

async function requireEligible(client, booking, kind) {
  const refuse = (message) => new AppError(409, 'PAYMENT_NOT_ELIGIBLE', message);
  if (kind === 'deposit') {
    if (booking.status !== 'pending_deposit' || booking.deposit_status !== 'pending')
      throw refuse('Booking không còn chờ cọc.');
    return;
  }
  const gallery = await readGallery(client, booking);
  if (!gallery.canPayBalance) {
    throw refuse(gallery.blockingReasons.payBalance[0]?.message ?? 'Khoản còn lại chưa thể thanh toán.');
  }
}

router.post(
  '/bookings/:bookingId/payments',
  ...customer,
  validateBody({
    kind: {
      type: 'string',
      required: true,
      enum: ['deposit', 'balance'],
      messages: { enum: 'Chọn deposit hoặc balance.' },
    },
  }),
  async (req, res) => {
    const { kind } = req.valid.body;
    const [status, row] = await db.tx(async (client) => {
      const booking = await bookings.ownedBooking(client, req.params.bookingId, req.user.id, { lock: true });
      await requireEligible(client, booking, kind);
      const existing = (
        await client.query('select * from payments where booking_id = $1 and kind = $2 order by created_at', [
          booking.id,
          kind,
        ])
      ).rows;
      const pending = existing.find((p) => p.status === 'pending');
      const { tmnCode, hashSecret, returnUrl } = config.vnpay;
      const ready = Boolean(tmnCode && hashSecret && returnUrl);
      if (pending && !ready) return [200, pending];
      if (pending) {
        // Same session (contract: no duplicate), but a freshly signed link: the stored one expires 15 minutes after it was made.
        const txnRef = vnpay.payableTxnRef(pending.gateway_url);
        const fresh = vnpay.buildPaymentUrl({ paymentId: pending.id, amount: pending.amount, txnRef, ip: req.ip });
        const { rows } = await client.query('update payments set gateway_url = $1 where id = $2 returning *', [
          fresh,
          pending.id,
        ]);
        return [200, rows[0]];
      }

      if (!ready) {
        throw new AppError(503, 'PAYMENT_GATEWAY_UNAVAILABLE', 'Cổng thanh toán chưa được cấu hình.');
      }
      const id = `pay-${booking.id}-${kind}-${existing.length + 1}`;
      // R3: the amount is the booking's, never the client's.
      const amount = kind === 'deposit' ? booking.deposit_amount : booking.balance_amount;
      const url = vnpay.buildPaymentUrl({ paymentId: id, amount, ip: req.ip });
      const { rows } = await client.query(
        'insert into payments (id, booking_id, kind, amount, gateway_url) values ($1, $2, $3, $4, $5) returning *',
        [id, booking.id, kind, amount, url],
      );
      return [201, rows[0]];
    });
    res.status(status).json(session(row));
  },
);

// The payment and its booking, only for the customer who owns it.
async function ownedPayment(client, paymentId, userId, { lock = false } = {}) {
  const missing = new AppError(404, 'NOT_FOUND', 'Không tìm thấy phiên thanh toán.');
  const found = (await client.query('select booking_id from payments where id = $1', [paymentId])).rows[0];
  if (!found) throw missing;
  const booking = await bookings.findBooking(client, found.booking_id, { lock }); // booking first: one lock order
  if (!booking || booking.customer_id !== userId) throw missing;
  const { rows } = lock
    ? await client.query('select * from payments where id = $1 for update', [paymentId])
    : await client.query('select * from payments where id = $1', [paymentId]);
  return { payment: rows[0], booking };
}

router.get('/payments/:paymentId', ...customer, async (req, res) => {
  const { payment } = await ownedPayment(db, req.params.paymentId, req.user.id);
  res.json(session(payment));
});

router.post('/payments/:paymentId/gateway-result', ...customer, async (req, res) => {
  const row = await db.tx(async (client) => {
    await bookings.lockBookingResources(client); // before any row lock, same order as the bookings module
    const { payment, booking } = await ownedPayment(client, req.params.paymentId, req.user.id, { lock: true });
    // R8: only a correctly signed result for this session and this amount counts.
    const result = vnpay.verifyResult(req.body, { paymentId: payment.id, amount: payment.amount });
    if (!result.valid) throw new AppError(400, 'INVALID_GATEWAY_RESULT', 'Kết quả thanh toán không hợp lệ.');

    const status = result.success ? 'succeeded' : 'failed';
    if (payment.status !== 'pending') {
      if (payment.status === status) return payment; // same result again: applied once
      throw new AppError(409, 'PAYMENT_ALREADY_FINALIZED', 'Phiên đã có kết quả thanh toán.');
    }

    if (result.success) {
      await requireEligible(client, booking, payment.kind);
      if (payment.kind === 'deposit') {
        // R4: check person and room again; a clash rolls everything back and the session stays pending.
        const conflicts = await bookings.checkClash(client, { bookingId: booking.id });
        if (conflicts.length) {
          throw new AppError(
            409,
            'RESOURCE_CONFLICT',
            `Không giữ được lịch: ${conflicts[0].reason}`,
            {},
            { conflicts },
          );
        }
        const booked = await bookings.applyBookingTransition(booking.id, 'booked', client);
        await client.query("update bookings set deposit_status = 'paid' where id = $1", [booking.id]);
        await planBookingWork(client, booked);
      } else {
        await client.query("update bookings set balance_status = 'paid', updated_at = now() where id = $1", [
          booking.id,
        ]);
      }
    }
    const { rows } = await client.query(
      `update payments set status = $2, failure_code = $3, gateway_txn = $4, finalized_at = now()
        where id = $1 returning *`,
      [payment.id, status, result.success ? null : 'gateway_declined', req.body.vnp_TransactionNo ?? null],
    );
    return rows[0];
  });
  res.json(session(row));
});

module.exports = router;
