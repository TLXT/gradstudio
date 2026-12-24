import { createEditJob, findJob } from '../lib/m03-booking-work.mjs';
import { findOwnedBooking, M03Error, m03Route, readField, response, validId } from '../lib/m03-request.mjs';

export function findGallery(state, bookingId) {
  return state.galleries.find((gallery) => gallery.bookingId === bookingId);
}

export function galleryForUpdate(state, bookingId) {
  const existing = findGallery(state, bookingId);
  if (existing) return existing;
  const gallery = { bookingId, photos: [], selectedPhotoIds: [] };
  state.galleries.push(gallery);
  return gallery;
}

function selectionLimit(state, booking) {
  const selectedPackage = state.catalogue.packages.find((item) => item.id === booking.package.id);
  if (!Number.isSafeInteger(selectedPackage?.photoQuota) || selectedPackage.photoQuota < 1) {
    throw new M03Error(500, 'INTERNAL_ERROR', 'Gói chụp chưa có quota ảnh hợp lệ.');
  }
  return selectedPackage.photoQuota;
}

function validSelection(photoIds, photos, limit) {
  if (!Array.isArray(photoIds) || photoIds.length > limit || new Set(photoIds).size !== photoIds.length) {
    return false;
  }
  const ids = new Set(photos.map((photo) => photo.id));
  return photoIds.every((id) => validId(id) && ids.has(id));
}

export function hasValidSelection(state, booking) {
  const gallery = findGallery(state, booking.id);
  return Boolean(
    gallery?.selectedPhotoIds.length &&
    validSelection(gallery.selectedPhotoIds, gallery.photos, selectionLimit(state, booking)),
  );
}

function bookingReasons(state, booking) {
  const reasons = [];
  if (booking.status !== 'booked') reasons.push(reason('BOOKING_NOT_BOOKED', 'Booking chưa ở trạng thái Đã đặt lịch.'));
  if (booking.payment.depositStatus !== 'paid') reasons.push(reason('DEPOSIT_UNPAID', 'Booking chưa thanh toán cọc.'));
  if (findJob(state, booking.id, 'shoot')?.status !== 'completed') {
    reasons.push(reason('SHOOT_NOT_COMPLETED', 'Công việc chụp chưa hoàn thành.'));
  }
  if (booking.payment.balanceStatus === 'paid')
    reasons.push(reason('BALANCE_PAID', 'Khoản còn lại đã được thanh toán.'));
  return reasons;
}

function reason(code, message) {
  return { code, message };
}

export function balanceBlockingReasons(state, booking) {
  const reasons = bookingReasons(state, booking);
  if (!hasValidSelection(state, booking)) reasons.push(reason('SELECTION_REQUIRED', 'Cần lưu ít nhất một ảnh hợp lệ.'));
  return reasons;
}

function serializeGallery(state, booking) {
  const { photos = [], selectedPhotoIds = [] } = findGallery(state, booking.id) ?? {};
  const photosReady = Boolean(booking.photosReady && findJob(state, booking.id, 'edit')?.status === 'completed');
  const received = booking.status === 'completed';
  const select = bookingReasons(state, booking);
  if (!photos.length) select.push(reason('NO_PREVIEWS', 'Booking chưa có ảnh xem trước.'));
  const receive = [];
  if (received) {
    receive.push(reason('ALREADY_RECEIVED', 'Bạn đã nhận ảnh.'));
  } else {
    if (booking.status !== 'booked')
      receive.push(reason('BOOKING_NOT_BOOKED', 'Booking chưa ở trạng thái Đã đặt lịch.'));
    if (booking.payment.depositStatus !== 'paid')
      receive.push(reason('DEPOSIT_UNPAID', 'Booking chưa thanh toán cọc.'));
    if (booking.payment.balanceStatus !== 'paid')
      receive.push(reason('BALANCE_UNPAID', 'Khoản còn lại chưa được thanh toán.'));
    if (!photosReady) receive.push(reason('PHOTOS_NOT_READY', 'Ảnh đã chỉnh chưa sẵn sàng.'));
    if (!booking.finalFileUrl) receive.push(reason('FINAL_LINK_MISSING', 'Studio chưa cập nhật link giao ảnh.'));
  }
  const payBalance = balanceBlockingReasons(state, booking);
  return {
    bookingId: booking.id,
    bookingStatus: booking.status,
    selectionLimit: selectionLimit(state, booking),
    photos,
    selectedPhotoIds,
    payment: booking.payment,
    photosReady,
    canSelect: !select.length,
    canPayBalance: !payBalance.length,
    canReceive: !receive.length,
    blockingReasons: { select, payBalance, receive },
    finalFileUrl: received ? booking.finalFileUrl : null,
  };
}

function readGallery({ state, user, params }) {
  return response(serializeGallery(state, findOwnedBooking(state, params.bookingId, user.id)));
}

function saveSelection({ state, user, params, body }) {
  const booking = findOwnedBooking(state, params.bookingId, user.id);
  const gallery = serializeGallery(state, booking);
  const photoIds = readField(
    body,
    'photoIds',
    (value) => validSelection(value, gallery.photos, gallery.selectionLimit),
    `Chọn tối đa ${gallery.selectionLimit} ảnh khác nhau thuộc booking này.`,
  );
  if (!gallery.canSelect) {
    throw new M03Error(409, 'SELECTION_NOT_ALLOWED', gallery.blockingReasons.select[0].message);
  }

  const editJob = photoIds.length && !findJob(state, booking.id, 'edit') ? createEditJob(booking) : null;
  galleryForUpdate(state, booking.id).selectedPhotoIds = [...photoIds];
  if (editJob) state.jobs.push(editJob);
  return response(serializeGallery(state, booking));
}

function receiveImages({ state, user, params, bookingTransitions }) {
  const booking = findOwnedBooking(state, params.bookingId, user.id);
  const gallery = serializeGallery(state, booking);
  if (booking.status === 'completed') return response(gallery);
  if (!gallery.canReceive) {
    throw new M03Error(409, 'DELIVERY_NOT_READY', gallery.blockingReasons.receive[0].message);
  }
  const updated = bookingTransitions.receiveFinalFiles(state, booking.id, user.id);
  return response(serializeGallery(state, updated));
}

export const galleryRoutes = [
  m03Route('GET', '/api/bookings/{bookingId}/gallery', 'customer', readGallery),
  m03Route('PUT', '/api/bookings/{bookingId}/gallery/selection', 'customer', saveSelection),
  m03Route('POST', '/api/bookings/{bookingId}/receive', 'customer', receiveImages),
];
