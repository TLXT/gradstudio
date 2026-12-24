import { M02Error } from './m02-request.mjs';
import { requireAvailableSchedule, scheduleLabels } from '../handlers/schedule.mjs';

const now = () => new Date().toISOString();
const editable = new Set(['pending_deposit', 'booked']);

export function findBooking(state, id) {
  const booking = state.bookings.find((item) => item.id === id);
  if (!booking) throw new M02Error(404, 'Không tìm thấy booking.');
  return booking;
}

function nextBookingId(bookings) {
  let number = 1024;
  while (bookings.some((item) => item.id === `GS-${number}`)) number++;
  return `GS-${number}`;
}

export function createBooking(state, conversationId, proposalId) {
  const conversation = state.conversations.find((item) => item.id === conversationId);
  const proposal = conversation?.proposals.find((item) => item.id === proposalId);
  if (!conversation || !proposal) throw new M02Error(404, 'Không tìm thấy hội thoại hoặc đề xuất.');
  if (conversation.bookingId || state.bookings.some((item) => item.conversationId === conversationId)) {
    throw new M02Error(409, 'Hội thoại đã có booking.');
  }
  if (conversation.activeProposalId !== proposalId || proposal.status !== 'accepted') {
    throw new M02Error(409, 'Cần Khách đồng ý với đề xuất hiện tại.');
  }
  const selectedPackage = state.catalogue.packages.find((item) => item.id === conversation.packageId);
  if (!selectedPackage || !Number.isSafeInteger(selectedPackage.price) || selectedPackage.price < 0) {
    throw new M02Error(409, 'Cần chốt gói hợp lệ cho hội thoại.');
  }

  const createdAt = now();
  const totalAmount = selectedPackage.price;
  const depositAmount = Math.round(totalAmount * 0.3);
  const booking = {
    id: nextBookingId(state.bookings),
    conversationId,
    proposalId,
    customer: { ...conversation.customer },
    package: { id: selectedPackage.id, name: selectedPackage.name },
    status: 'pending_deposit',
    schedule: structuredClone(proposal.schedule),
    resourceLabels: scheduleLabels(state, proposal.schedule),
    payment: {
      currency: 'VND',
      totalAmount,
      depositAmount,
      balanceAmount: totalAmount - depositAmount,
      depositStatus: 'pending',
      balanceStatus: 'pending',
    },
    finalFileUrl: null,
    photosReady: false,
    createdAt,
    updatedAt: createdAt,
  };
  state.bookings.push(booking);
  conversation.bookingId = booking.id;
  conversation.updatedAt = createdAt;
  return booking;
}

export function reminderAtForBooking(booking, settings) {
  const start = booking.schedule.makeup?.startsAt ?? booking.schedule.shoot.startsAt;
  return new Date(Date.parse(start) - settings.reminderOffsetHours * 3600000).toISOString();
}

function updateBooking(state, previous, next, planBookingWork) {
  let work;
  if (previous.status === 'booked' || next.status === 'booked') {
    if (typeof planBookingWork !== 'function') {
      throw new M02Error(503, 'Chưa kết nối phần phân công và nhắc lịch.');
    }
    work = planBookingWork({
      state: structuredClone(state),
      previous: structuredClone(previous),
      next: structuredClone(next),
      reminderAt: next.status === 'booked' ? reminderAtForBooking(next, state.settings) : null,
    });
    if (!Array.isArray(work?.jobs) || !Array.isArray(work?.reminders)) {
      throw new TypeError('planBookingWork phải trả jobs và reminders.');
    }
  }
  const bookingList = state.bookings.map((item) => (item.id === previous.id ? next : item));
  if (work) {
    state.jobs = work.jobs;
    state.reminders = work.reminders;
  }
  state.bookings = bookingList;
  return next;
}

export function confirmDeposit(state, id, planBookingWork) {
  const previous = findBooking(state, id);
  if (['booked', 'completed'].includes(previous.status) && previous.payment.depositStatus === 'paid') {
    return previous;
  }
  if (previous.status !== 'pending_deposit') throw new M02Error(409, 'Booking không còn chờ cọc.');
  requireAvailableSchedule(state, previous.schedule, previous.id);
  return updateBooking(
    state,
    previous,
    {
      ...previous,
      status: 'booked',
      payment: { ...previous.payment, depositStatus: 'paid' },
      updatedAt: now(),
    },
    planBookingWork,
  );
}

export function changeBookingSchedule(state, id, schedule, planBookingWork) {
  const previous = findBooking(state, id);
  if (!editable.has(previous.status)) throw new M02Error(409, 'Booking hiện tại không thể đổi lịch.');
  requireAvailableSchedule(state, schedule, previous.id);
  return updateBooking(
    state,
    previous,
    {
      ...previous,
      schedule,
      resourceLabels: scheduleLabels(state, schedule),
      updatedAt: now(),
    },
    planBookingWork,
  );
}

export function cancelBooking(state, id, planBookingWork) {
  const previous = findBooking(state, id);
  if (!editable.has(previous.status)) throw new M02Error(409, 'Booking hiện tại không thể hủy.');
  return updateBooking(state, previous, { ...previous, status: 'cancelled', updatedAt: now() }, planBookingWork);
}

function readyForDelivery(booking) {
  return (
    booking.status === 'booked' &&
    booking.photosReady &&
    booking.payment.depositStatus === 'paid' &&
    booking.payment.balanceStatus === 'paid'
  );
}

export function saveFinalFile(state, id, finalFileUrl) {
  const booking = findBooking(state, id);
  if (!readyForDelivery(booking))
    throw new M02Error(409, 'Cần hoàn tất thanh toán và chuẩn bị ảnh trước khi lưu link.');
  booking.finalFileUrl = finalFileUrl;
  booking.updatedAt = now();
  return booking;
}

export function receiveFinalFiles(state, id, customerId) {
  const booking = findBooking(state, id);
  if (booking.customer.id !== customerId) throw new M02Error(404, 'Không tìm thấy booking.');
  if (booking.status === 'completed') return booking;
  if (!readyForDelivery(booking) || !booking.finalFileUrl) {
    throw new M02Error(409, 'Booking chưa đủ điều kiện nhận ảnh.');
  }
  booking.status = 'completed';
  booking.updatedAt = now();
  const conversation = state.conversations.find((item) => item.id === booking.conversationId);
  if (conversation) {
    conversation.status = 'completed';
    conversation.updatedAt = booking.updatedAt;
  }
  return booking;
}
