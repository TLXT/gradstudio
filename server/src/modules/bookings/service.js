'use strict';
const { AppError } = require('../../errors');
const config = require('../../config/env');
const { checkSchedule, studioTime } = require('../schedule/service');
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

module.exports = { checkClash, applyBookingTransition, getReminderOffsetHours,
  lockBookingResources, scheduleFromBooking };
