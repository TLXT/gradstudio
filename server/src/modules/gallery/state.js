'use strict';
// What the gallery of a booking allows right now (docs/api/09-gallery.md). Used by gallery, jobs and payments.
const { paymentOf } = require('../bookings/service');
const { jobOfType } = require('../jobs/work');

const reason = (code, message) => ({ code, message });
const previewUrl = (id) => `/api/previews/${encodeURIComponent(id)}/file`;

async function readGallery(client, booking) {
  const photos = (await client.query(
    'select id, alt from previews where booking_id = $1 order by position', [booking.id])).rows
    .map((p) => ({ id: p.id, url: previewUrl(p.id), alt: p.alt }));
  const selected = (await client.query(
    'select photo_id from gallery_selections where booking_id = $1 order by position', [booking.id])).rows
    .map((r) => r.photo_id);
  const shoot = await jobOfType(client, booking.id, 'shoot');
  const edit = await jobOfType(client, booking.id, 'edit');

  const booked = booking.status === 'booked';
  const depositPaid = booking.deposit_status === 'paid';
  const balancePaid = booking.balance_status === 'paid';
  const photosReady = Boolean(booking.photos_ready && edit?.status === 'completed');
  const received = booking.status === 'completed';

  const notBooked = reason('BOOKING_NOT_BOOKED', 'Booking chưa ở trạng thái Đã đặt lịch.');
  const noDeposit = reason('DEPOSIT_UNPAID', 'Booking chưa thanh toán cọc.');
  const base = [];
  if (!booked) base.push(notBooked);
  if (!depositPaid) base.push(noDeposit);
  if (shoot?.status !== 'completed') base.push(reason('SHOOT_NOT_COMPLETED', 'Công việc chụp chưa hoàn thành.'));
  if (balancePaid) base.push(reason('BALANCE_PAID', 'Khoản còn lại đã được thanh toán.'));

  const select = [...base];
  if (!photos.length) select.push(reason('NO_PREVIEWS', 'Booking chưa có ảnh xem trước.'));
  const payBalance = [...base];
  if (!selected.length || selected.length > booking.photo_quota) {
    payBalance.push(reason('SELECTION_REQUIRED', 'Cần lưu ít nhất một ảnh hợp lệ.'));
  }

  const receive = [];
  if (received) {
    receive.push(reason('ALREADY_RECEIVED', 'Bạn đã nhận ảnh.'));
  } else {
    if (!booked) receive.push(notBooked);
    if (!depositPaid) receive.push(noDeposit);
    if (!balancePaid) receive.push(reason('BALANCE_UNPAID', 'Khoản còn lại chưa được thanh toán.'));
    if (!photosReady) receive.push(reason('PHOTOS_NOT_READY', 'Ảnh đã chỉnh chưa sẵn sàng.'));
    if (!booking.final_file_url) receive.push(reason('FINAL_LINK_MISSING', 'Studio chưa cập nhật link giao ảnh.'));
  }

  return {
    bookingId: booking.id,
    bookingStatus: booking.status,
    selectionLimit: booking.photo_quota,
    photos,
    selectedPhotoIds: selected,
    payment: paymentOf(booking),
    photosReady,
    canSelect: select.length === 0,
    canPayBalance: payBalance.length === 0,
    canReceive: receive.length === 0,
    blockingReasons: { select, payBalance, receive },
    finalFileUrl: received ? booking.final_file_url : null,
  };
}

module.exports = { readGallery, previewUrl };
