import { balanceBlockingReasons } from './gallery.mjs';
import { planBookingWork } from '../lib/m03-booking-work.mjs';
import { findOwnedBooking, M03Error, m03Route, readField, response, validId } from '../lib/m03-request.mjs';

function requireEligible(state, booking, kind) {
  if (kind === 'deposit') {
    if (booking.status === 'pending_deposit' && booking.payment.depositStatus === 'pending') return;
    throw new M03Error(409, 'PAYMENT_NOT_ELIGIBLE', 'Booking không còn chờ cọc.');
  }
  const reasons = balanceBlockingReasons(state, booking);
  if (booking.payment.balanceStatus !== 'pending' || reasons.length) {
    throw new M03Error(409, 'PAYMENT_NOT_ELIGIBLE', reasons[0]?.message ?? 'Khoản còn lại chưa thể thanh toán.');
  }
}

function startPayment({ state, user, params, body }) {
  const booking = findOwnedBooking(state, params.bookingId, user.id);
  const kind = readField(body, 'kind', (value) => ['deposit', 'balance'].includes(value), 'Chọn deposit hoặc balance.');
  requireEligible(state, booking, kind);

  const sessions = state.payments.filter((item) => item.bookingId === booking.id && item.kind === kind);
  const pending = sessions.find((item) => item.status === 'pending');
  if (pending) return response(pending);

  const id = `pay-${booking.id}-${kind}-${sessions.length + 1}`;
  const session = {
    id,
    bookingId: booking.id,
    kind,
    amount: kind === 'deposit' ? booking.payment.depositAmount : booking.payment.balanceAmount,
    currency: booking.payment.currency,
    status: 'pending',
    targetUrl: `/payments/test/${encodeURIComponent(id)}`,
    returnUrl: `/payments/result/${encodeURIComponent(id)}`,
    failureCode: null,
  };
  state.payments.push(session);
  return response(session, 201);
}

function findSession(state, paymentId, userId) {
  const session = validId(paymentId) && state.payments.find((item) => item.id === paymentId);
  if (!session) throw new M03Error(404, 'NOT_FOUND', 'Không tìm thấy phiên thanh toán.');
  return { session, booking: findOwnedBooking(state, session.bookingId, userId) };
}

function readPayment({ state, user, params }) {
  return response(findSession(state, params.paymentId, user.id).session);
}

function applyDeposit(state, booking, bookingTransitions) {
  if (typeof bookingTransitions?.confirmDeposit !== 'function') {
    throw new M03Error(503, 'BOOKING_WORK_UNAVAILABLE', 'Chưa kết nối phần xác nhận cọc và phân công.');
  }
  try {
    bookingTransitions.confirmDeposit(state, booking.id, planBookingWork);
  } catch (error) {
    if (error.status === 409 && error.conflicts?.length) {
      throw new M03Error(409, 'RESOURCE_CONFLICT', error.message, { conflicts: error.conflicts });
    }
    if (error.status === 503) {
      throw new M03Error(503, 'BOOKING_WORK_UNAVAILABLE', error.message);
    }
    throw error;
  }
}

function recordResult({ state, user, params, body, bookingTransitions }) {
  const { session, booking } = findSession(state, params.paymentId, user.id);
  const outcome = readField(
    body,
    'outcome',
    (value) => ['success', 'failure'].includes(value),
    'Chọn success hoặc failure.',
  );
  const status = outcome === 'success' ? 'succeeded' : 'failed';
  if (session.status === status) return response(session);
  if (session.status !== 'pending') {
    throw new M03Error(409, 'PAYMENT_ALREADY_FINALIZED', 'Phiên đã có kết quả thanh toán.');
  }

  requireEligible(state, booking, session.kind);
  if (outcome === 'failure') {
    session.failureCode = 'gateway_declined';
  } else if (session.kind === 'deposit') {
    applyDeposit(state, booking, bookingTransitions);
  } else {
    booking.payment.balanceStatus = 'paid';
    booking.updatedAt = new Date().toISOString();
  }
  session.status = status;
  return response(session);
}

export const paymentRoutes = [
  m03Route('POST', '/api/bookings/{bookingId}/payments', 'customer', startPayment),
  m03Route('GET', '/api/payments/{paymentId}', 'customer', readPayment),
  m03Route('POST', '/api/payments/{paymentId}/test-result', 'customer', recordResult),
];
