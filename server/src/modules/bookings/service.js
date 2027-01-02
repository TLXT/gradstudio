'use strict';
const { AppError } = require('../../errors');
const { randomUUID } = require('node:crypto');
const config = require('../../config/env');
const { checkSchedule, studioTime, validateSchedule } = require('../schedule/service');
const { getReminderOffsetHours } = require('../settings/service');
const { readPackage } = require('./catalogue');
const { syncBookingWork } = require('./work-sync');

// All claim/reschedule/cancel writers must take this transaction-level lock
// BEFORE row locks. A check alone is read-only and does not reserve resources.
async function lockBookingResources(client) {
  await client.query('select pg_advisory_xact_lock($1::integer, $2::integer)', [24120394, 1024]);
}

function scheduleFromBooking(row) {
  return {
    makeup:
      row.makeup_id === null
        ? null
        : {
            staffId: row.makeup_id,
            startsAt: studioTime(row.makeup_starts_at),
            endsAt: studioTime(row.makeup_ends_at),
          },
    shoot: {
      staffId: row.photographer_id,
      roomId: row.room_id,
      startsAt: studioTime(row.shoot_starts_at),
      endsAt: studioTime(row.shoot_ends_at),
    },
  };
}

async function getBooking(client, id, lock = false) {
  const result = lock
    ? await client.query('select * from bookings where id=$1 for update', [id])
    : await client.query('select * from bookings where id=$1', [id]);
  if (!result.rows[0]) throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy booking.');
  return result.rows[0];
}

// Payments, jobs and gallery (#35): null instead of 404 when the booking does not exist.
async function findBooking(client, id, { lock = false } = {}) {
  const { rows } = lock
    ? await client.query('select * from bookings where id=$1 for update', [id])
    : await client.query('select * from bookings where id=$1', [id]);
  return rows[0] || null;
}

// The booking of this customer, else 404 (another customer's booking looks like a missing one).
async function ownedBooking(client, id, customerId, options) {
  const booking = await findBooking(client, id, options);
  if (!booking || booking.customer_id !== customerId) throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy booking.');
  return booking;
}

const paymentOf = (b) => ({
  currency: 'VND',
  totalAmount: b.total_amount,
  depositAmount: b.deposit_amount,
  balanceAmount: b.balance_amount,
  depositStatus: b.deposit_status,
  balanceStatus: b.balance_status,
});

async function checkClash(client, { bookingId, excludeBookingId = bookingId }) {
  const row = await getBooking(client, bookingId);
  return (await checkSchedule(client, scheduleFromBooking(row), { excludeBookingId, suggest: false })).conflicts;
}

async function applyBookingTransition(bookingId, to, client) {
  await lockBookingResources(client);
  const row = await getBooking(client, bookingId, true);
  const allowed = { pending_deposit: ['booked', 'cancelled'], booked: ['completed', 'cancelled'] };
  if (!allowed[row.status]?.includes(to))
    throw new AppError(409, 'CONFLICT', 'Không thể chuyển trạng thái booking ở bước này.');
  if (to === 'booked') {
    // Repeat the check under the shared write lock; a previous read may be stale.
    const conflicts = await checkClash(client, { bookingId });
    if (conflicts.length) throw new AppError(409, 'RESOURCE_CONFLICT', conflicts[0].reason, {}, { conflicts });
  }
  if (
    to === 'completed' &&
    (row.deposit_status !== 'paid' || row.balance_status !== 'paid' || !row.photos_ready || !row.final_file_url)
  ) {
    throw new AppError(409, 'DELIVERY_NOT_READY', 'Booking chưa đủ điều kiện nhận ảnh.');
  }
  const { rows } = await client.query('update bookings set status=$2, updated_at=$3 where id=$1 returning *', [
    bookingId,
    to,
    config.now(),
  ]);
  if (to === 'completed') {
    await client.query("update conversations set status='completed',updated_at=$2 where id=$1", [
      row.conversation_id,
      config.now(),
    ]);
  }
  return rows[0];
}

function requireMutable(row) {
  if (!['pending_deposit', 'booked'].includes(row.status)) {
    throw new AppError(409, 'CONFLICT', 'Booking hiện tại không cho phép đổi hoặc hủy lịch.');
  }
}

async function rescheduleBooking(client, id, value) {
  await lockBookingResources(client);
  const row = await getBooking(client, id, true);
  requireMutable(row);
  if (row.balance_status === 'paid') {
    throw new AppError(409, 'CONFLICT', 'Booking đã thanh toán đủ nên không thể đổi lịch.');
  }
  const schedule = await validateSchedule(client, value);
  const { conflicts } = await checkSchedule(client, schedule, { excludeBookingId: id, suggest: false });
  if (conflicts.length) throw new AppError(409, 'RESOURCE_CONFLICT', conflicts[0].reason, {}, { conflicts });
  await client.query(
    `update bookings set photographer_id=$2,room_id=$3,shoot_starts_at=$4,shoot_ends_at=$5,
    makeup_id=$6,makeup_starts_at=$7,makeup_ends_at=$8,updated_at=$9 where id=$1`,
    [
      id,
      schedule.shoot.staffId,
      schedule.shoot.roomId,
      schedule.shoot.startsAt,
      schedule.shoot.endsAt,
      schedule.makeup?.staffId || null,
      schedule.makeup?.startsAt || null,
      schedule.makeup?.endsAt || null,
      config.now(),
    ],
  );
  if (row.status === 'booked') await syncBookingWork(client, row, await getBooking(client, id));
}

async function cancelPendingBooking(client, id) {
  await lockBookingResources(client);
  const row = await getBooking(client, id, true);
  requireMutable(row);
  const next = await applyBookingTransition(id, 'cancelled', client);
  if (row.status === 'booked') await syncBookingWork(client, row, next);
}

const hasControlOrBackslash = (value) => [...value].some((c) => c < ' ' || c === '\x7f' || c === '\\');

async function saveFinalLink(client, id, value) {
  if (hasControlOrBackslash(value)) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Link ảnh không hợp lệ.', {
      finalFileUrl: 'Không dùng ký tự điều khiển hoặc dấu gạch chéo ngược.',
    });
  }
  let valid = value.startsWith('/') && !value.startsWith('//');
  if (!valid) {
    try {
      const url = new URL(value);
      valid = url.protocol === 'https:' && !!url.hostname && !url.username && !url.password;
    } catch {
      valid = false;
    }
  }
  if (!valid)
    throw new AppError(400, 'VALIDATION_ERROR', 'Link ảnh không hợp lệ.', {
      finalFileUrl: 'Nhập đường dẫn /... hoặc URL https hợp lệ.',
    });
  const row = await getBooking(client, id, true);
  if (row.status !== 'booked' || row.deposit_status !== 'paid' || row.balance_status !== 'paid' || !row.photos_ready) {
    throw new AppError(409, 'DELIVERY_NOT_READY', 'Chỉ lưu link khi đã thanh toán đủ và ảnh sẵn sàng.');
  }
  await client.query('update bookings set final_file_url=$2,updated_at=$3 where id=$1', [id, value, config.now()]);
}

async function createBooking(client, conversationId, proposalId) {
  // Consistent writer order, including callers that later confirm the deposit.
  await lockBookingResources(client);
  const conversation = (await client.query('select * from conversations where id=$1 for update', [conversationId]))
    .rows[0];
  if (!conversation) throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy hội thoại.');
  const proposal = (
    await client.query('select * from proposals where id=$1 and conversation_id=$2 for update', [
      proposalId,
      conversationId,
    ])
  ).rows[0];
  if (!proposal) throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy đề xuất trong hội thoại.');
  const existing = (await client.query('select id from bookings where conversation_id=$1', [conversationId])).rows[0];
  if (
    existing ||
    !proposal.is_active ||
    proposal.status !== 'accepted' ||
    conversation.status !== 'confirmed' ||
    !conversation.package_id ||
    conversation.package_id !== proposal.package_id
  ) {
    throw new AppError(
      409,
      'CONFLICT',
      existing ? 'Hội thoại đã có booking.' : 'Cần Khách đồng ý với đề xuất hiện tại và chốt gói hợp lệ.',
    );
  }
  const item = await readPackage(client, conversation.package_id, { forAction: 'booking' });
  const schedule = await validateSchedule(client, proposal.schedule);
  const deposit = Math.round((item.price_vnd * 30) / 100);
  const id = `GS-${randomUUID()}`;
  const now = config.now();
  // Pending create deliberately holds no resource slot and creates no peer
  // payment/jobs/reminders. Deposit confirmation must recheck R1 later.
  await client.query(
    `insert into bookings
    (id,conversation_id,proposal_id,customer_id,package_id,package_name,photo_quota,status,
     total_amount,deposit_amount,balance_amount,deposit_status,balance_status,
     photographer_id,makeup_id,room_id,shoot_starts_at,shoot_ends_at,makeup_starts_at,makeup_ends_at,
     final_file_url,photos_ready,created_at,updated_at)
    values ($1,$2,$3,$4,$5,$6,$7,'pending_deposit',$8,$9,$10,'pending','pending',
     $11,$12,$13,$14,$15,$16,$17,null,false,$18,$18)`,
    [
      id,
      conversationId,
      proposalId,
      conversation.customer_id,
      item.id,
      item.name,
      item.photo_quota,
      item.price_vnd,
      deposit,
      item.price_vnd - deposit,
      schedule.shoot.staffId,
      schedule.makeup?.staffId || null,
      schedule.shoot.roomId,
      schedule.shoot.startsAt,
      schedule.shoot.endsAt,
      schedule.makeup?.startsAt || null,
      schedule.makeup?.endsAt || null,
      now,
    ],
  );
  await client.query('update conversations set updated_at=$2 where id=$1', [conversationId, now]);
  return id;
}

module.exports = {
  checkClash,
  applyBookingTransition,
  getReminderOffsetHours,
  createBooking,
  lockBookingResources,
  scheduleFromBooking,
  rescheduleBooking,
  cancelPendingBooking,
  saveFinalLink,
  findBooking,
  ownedBooking,
  paymentOf,
};
