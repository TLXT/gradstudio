'use strict';
// TẠM (#35): signatures of docs/plans/pa4-t-decisions.md. Nguyen's #34 version replaces this file.
// All functions take the client of an open transaction.
const { AppError } = require('../../errors');

const ALLOWED = {
  booked: ['pending_deposit'],
  completed: ['booked'],
  cancelled: ['pending_deposit', 'booked'],
};

async function findBooking(client, id, { lock = false } = {}) {
  // Two fixed texts, never one built at runtime (S1).
  const { rows } = lock
    ? await client.query('select * from bookings where id = $1 for update', [id])
    : await client.query('select * from bookings where id = $1', [id]);
  return rows[0] || null;
}

// The booking of this customer, else 404 (another customer's booking looks like a missing one).
async function ownedBooking(client, id, customerId, options) {
  const booking = await findBooking(client, id, options);
  if (!booking || booking.customer_id !== customerId) throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy booking.');
  return booking;
}

// Person and room busy times that overlap this booking. Booked and completed bookings block; waiting ones do not.
async function checkClash(client, { bookingId, excludeBookingId = bookingId }) {
  // One confirmation at a time, so two deposits cannot both take the same slot.
  await client.query('select pg_advisory_xact_lock(3501)');
  const booking = await findBooking(client, bookingId);
  if (!booking) throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy booking.');

  const wanted = [
    ['staff', booking.photographer_id, booking.shoot_starts_at, booking.shoot_ends_at],
    ['room', booking.room_id, booking.shoot_starts_at, booking.shoot_ends_at],
  ];
  if (booking.makeup_id) wanted.push(['staff', booking.makeup_id, booking.makeup_starts_at, booking.makeup_ends_at]);

  const others = (await client.query(
    "select * from bookings where id <> $1 and status in ('booked', 'completed')", [excludeBookingId])).rows;
  const taken = others.flatMap((b) => [
    ['staff', b.photographer_id, b.shoot_starts_at, b.shoot_ends_at, b.id],
    ['room', b.room_id, b.shoot_starts_at, b.shoot_ends_at, b.id],
    ...(b.makeup_id ? [['staff', b.makeup_id, b.makeup_starts_at, b.makeup_ends_at, b.id]] : []),
  ]);
  const busy = (await client.query('select * from resource_busy')).rows;

  const conflicts = [];
  for (const [resourceType, resourceId, startsAt, endsAt] of wanted) {
    const overlaps = (t, i, s, e) => t === resourceType && i === resourceId && s < endsAt && e > startsAt;
    for (const r of busy) {
      if (overlaps(r.resource_type, r.resource_id, r.starts_at, r.ends_at)) {
        conflicts.push({ resourceType, resourceId, startsAt: r.starts_at, endsAt: r.ends_at, reason: r.reason });
      }
    }
    for (const [t, i, s, e, other] of taken) {
      if (overlaps(t, i, s, e)) {
        conflicts.push({ resourceType, resourceId, startsAt: s, endsAt: e, reason: `Đã có booking ${other} trong khung giờ này.` });
      }
    }
  }
  return conflicts;
}

async function applyBookingTransition(bookingId, to, client) {
  const booking = await findBooking(client, bookingId, { lock: true });
  if (!booking) throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy booking.');
  if (!ALLOWED[to] || !ALLOWED[to].includes(booking.status)) {
    throw new AppError(409, 'CONFLICT', 'Booking không cho phép chuyển sang trạng thái này.');
  }
  const { rows } = await client.query(
    'update bookings set status = $2, updated_at = now() where id = $1 returning *', [bookingId, to]);
  return rows[0];
}

// Settings belong to #34; until then the contract default.
async function getReminderOffsetHours() {
  return 24;
}

const paymentOf = (b) => ({
  currency: 'VND',
  totalAmount: b.total_amount,
  depositAmount: b.deposit_amount,
  balanceAmount: b.balance_amount,
  depositStatus: b.deposit_status,
  balanceStatus: b.balance_status,
});

module.exports = { findBooking, ownedBooking, checkClash, applyBookingTransition, getReminderOffsetHours, paymentOf };
