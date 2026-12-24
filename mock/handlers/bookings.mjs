import { M02Error, m02Route, rejectFields, requireObject, statusFilter } from '../lib/m02-request.mjs';
import {
  cancelBooking,
  changeBookingSchedule,
  createBooking,
  findBooking,
  saveFinalFile,
} from '../lib/booking-transitions.mjs';
import { validateSchedule } from './schedule.mjs';

const readerRoles = ['admin', 'customer'];
const statuses = ['pending_deposit', 'booked', 'completed', 'cancelled'];

function summary({ id, customer, package: selectedPackage, status, schedule, resourceLabels, payment, updatedAt }) {
  return {
    id,
    customer,
    package: selectedPackage,
    status,
    schedule,
    resourceLabels,
    updatedAt,
    payment: {
      currency: payment.currency,
      totalAmount: payment.totalAmount,
      depositAmount: payment.depositAmount,
      balanceAmount: payment.balanceAmount,
      depositStatus: payment.depositStatus,
      balanceStatus: payment.balanceStatus,
    },
  };
}

function detail(booking, user) {
  return {
    ...summary(booking),
    conversationId: booking.conversationId,
    proposalId: booking.proposalId,
    createdAt: booking.createdAt,
    ...(user.role === 'admin' ? { finalFileUrl: booking.finalFileUrl } : {}),
  };
}

function visibleTo(booking, user) {
  return user.role === 'admin' || booking.customer.id === user.id;
}

function listBookings({ state, user, query }) {
  const status = statusFilter(query, statuses);
  const bookings = state.bookings.filter(
    (item) => visibleTo(item, user) && (status === null || item.status === status),
  );
  return { status: 200, body: bookings.map(summary) };
}

function readBooking({ state, user, params }) {
  const booking = findBooking(state, params.bookingId);
  if (!visibleTo(booking, user)) throw new M02Error(404, 'Không tìm thấy booking.');
  return { status: 200, body: detail(booking, user) };
}

function create({ state, user, body }) {
  const { conversationId, proposalId } = requireObject(body);
  rejectFields({
    conversationId: (typeof conversationId !== 'string' || !conversationId.trim()) && 'Cần ID hội thoại.',
    proposalId: (typeof proposalId !== 'string' || !proposalId.trim()) && 'Cần ID đề xuất.',
  });
  return { status: 201, body: detail(createBooking(state, conversationId, proposalId), user) };
}

function reschedule({ state, user, params, body, planBookingWork }) {
  const schedule = validateSchedule(state, requireObject(body).schedule);
  const booking = changeBookingSchedule(state, params.bookingId, schedule, planBookingWork);
  return { status: 200, body: detail(booking, user) };
}

function cancel({ state, user, params, planBookingWork }) {
  const booking = cancelBooking(state, params.bookingId, planBookingWork);
  return { status: 200, body: detail(booking, user) };
}

function validFileUrl(value) {
  if (!value || value.length > 2048 || /[\\\s]/.test(value)) return false;
  if (value.startsWith('/')) return !value.startsWith('//');
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}

function saveLink({ state, user, params, body }) {
  const { finalFileUrl } = requireObject(body);
  const url = typeof finalFileUrl === 'string' ? finalFileUrl.trim() : '';
  rejectFields({ finalFileUrl: !validFileUrl(url) && 'Nhập đường dẫn cục bộ hoặc URL HTTPS hợp lệ.' });
  return { status: 200, body: detail(saveFinalFile(state, params.bookingId, url), user) };
}

export const bookingRoutes = [
  m02Route('GET', '/api/bookings', readerRoles, listBookings),
  m02Route('GET', '/api/bookings/{bookingId}', readerRoles, readBooking),
  m02Route('POST', '/api/bookings', ['admin'], create),
  m02Route('PATCH', '/api/bookings/{bookingId}/schedule', ['admin'], reschedule),
  m02Route('POST', '/api/bookings/{bookingId}/cancel', ['admin'], cancel),
  m02Route('PATCH', '/api/bookings/{bookingId}/final-link', ['admin'], saveLink),
];
