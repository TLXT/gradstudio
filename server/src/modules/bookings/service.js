'use strict';
const { AppError } = require('../../errors');
const config = require('../../config/env');
const { checkSchedule, studioTime, validateSchedule } = require('../schedule/service');
const { getReminderOffsetHours } = require('../settings/service');

// All claim/reschedule/cancel writers must take this transaction-level lock
// BEFORE row locks. A check alone is read-only and does not reserve resources.
async function lockBookingResources(client) {
  await client.query('select pg_advisory_xact_lock($1::integer, $2::integer)', [24120394, 1024]);
}

function scheduleFromBooking(row) {
  return {
    makeup: row.makeup_id === null ? null : { staffId: row.makeup_id,
      startsAt: studioTime(row.makeup_starts_at), endsAt: studioTime(row.makeup_ends_at) },
    shoot: { staffId: row.photographer_id, roomId: row.room_id,
      startsAt: studioTime(row.shoot_starts_at), endsAt: studioTime(row.shoot_ends_at) },
  };
}

async function getBooking(client, id, lock = false) {
  const result = lock
    ? await client.query('select * from bookings where id=$1 for update', [id])
    : await client.query('select * from bookings where id=$1', [id]);
  if (!result.rows[0]) throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy booking.');
  return result.rows[0];
}

async function checkClash(client, { bookingId, excludeBookingId = bookingId }) {
  const row = await getBooking(client, bookingId);
  return (await checkSchedule(client, scheduleFromBooking(row), { excludeBookingId, suggest: false })).conflicts;
}

async function applyBookingTransition(bookingId, to, client) {
  await lockBookingResources(client);
  const row = await getBooking(client, bookingId, true);
  const allowed = { pending_deposit: ['booked', 'cancelled'], booked: ['completed', 'cancelled'] };
  if (!allowed[row.status]?.includes(to)) throw new AppError(409, 'CONFLICT', 'Không thể chuyển trạng thái booking ở bước này.');
  if (to === 'booked') {
    // Repeat the check under the shared write lock; a previous read may be stale.
    const conflicts = await checkClash(client, { bookingId });
    if (conflicts.length) throw new AppError(409, 'RESOURCE_CONFLICT', conflicts[0].reason, {}, { conflicts });
  }
  if (to === 'completed' && (row.deposit_status !== 'paid' || row.balance_status !== 'paid'
      || !row.photos_ready || !row.final_file_url)) {
    throw new AppError(409, 'DELIVERY_NOT_READY', 'Booking chưa đủ điều kiện nhận ảnh.');
  }
  const { rows } = await client.query('update bookings set status=$2, updated_at=$3 where id=$1 returning *',
    [bookingId, to, config.now()]);
  return rows[0];
}

function requireMutable(row) {
  if (!['pending_deposit', 'booked'].includes(row.status)) {
    throw new AppError(409, 'CONFLICT', 'Booking hiện tại không cho phép đổi hoặc hủy lịch.');
  }
}

function requireWorkAdapter(row) {
  // Do not acknowledge a change that would leave Tan's real jobs/reminders
  // stale. The booked mutation integration is a separate, still-open slice.
  if (row.status === 'booked') {
    throw new AppError(503, 'BOOKING_WORK_UNAVAILABLE', 'Chưa kết nối bộ đồng bộ công việc và nhắc lịch. Booking được giữ nguyên.');
  }
}

async function rescheduleBooking(client, id, value) {
  await lockBookingResources(client);
  const row = await getBooking(client, id, true);
  requireMutable(row);
  const schedule = await validateSchedule(client, value);
  const { conflicts } = await checkSchedule(client, schedule, { excludeBookingId: id, suggest: false });
  if (conflicts.length) throw new AppError(409, 'RESOURCE_CONFLICT', conflicts[0].reason, {}, { conflicts });
  requireWorkAdapter(row);
  await client.query(`update bookings set photographer_id=$2,room_id=$3,shoot_starts_at=$4,shoot_ends_at=$5,
    makeup_id=$6,makeup_starts_at=$7,makeup_ends_at=$8,updated_at=$9 where id=$1`,
  [id, schedule.shoot.staffId, schedule.shoot.roomId, schedule.shoot.startsAt, schedule.shoot.endsAt,
    schedule.makeup?.staffId || null, schedule.makeup?.startsAt || null, schedule.makeup?.endsAt || null, config.now()]);
}

async function cancelPendingBooking(client, id) {
  await lockBookingResources(client);
  const row = await getBooking(client, id, true);
  requireMutable(row);
  requireWorkAdapter(row);
  await applyBookingTransition(id, 'cancelled', client);
}

async function saveFinalLink(client, id, value) {
  if (/[\u0000-\u001f\u007f\\]/.test(value)) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Link ảnh không hợp lệ.', { finalFileUrl: 'Không dùng ký tự điều khiển hoặc dấu gạch chéo ngược.' });
  }
  let valid = value.startsWith('/') && !value.startsWith('//');
  if (!valid) {
    try { const url = new URL(value); valid = url.protocol === 'https:' && !!url.hostname && !url.username && !url.password; } catch { valid = false; }
  }
  if (!valid) throw new AppError(400, 'VALIDATION_ERROR', 'Link ảnh không hợp lệ.', { finalFileUrl: 'Nhập đường dẫn /... hoặc URL https hợp lệ.' });
  const row = await getBooking(client, id, true);
  if (row.status !== 'booked' || row.deposit_status !== 'paid' || row.balance_status !== 'paid' || !row.photos_ready) {
    throw new AppError(409, 'DELIVERY_NOT_READY', 'Chỉ lưu link khi đã thanh toán đủ và ảnh sẵn sàng.');
  }
  await client.query('update bookings set final_file_url=$2,updated_at=$3 where id=$1', [id, value, config.now()]);
}

module.exports = { checkClash, applyBookingTransition, getReminderOffsetHours,
  lockBookingResources, scheduleFromBooking, rescheduleBooking, cancelPendingBooking, saveFinalLink };
