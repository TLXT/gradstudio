'use strict';
// Jobs and reminders made from a booking (R4, R6).
const { getReminderOffsetHours } = require('../bookings/service');

async function addJob(client, { booking, taskType, assigneeId, title, startsAt, endsAt, location }) {
  await client.query(
    `insert into jobs (id, booking_id, assignee_id, title, task_type, starts_at, ends_at, location)
     values ($1, $2, $3, $4, $5, $6, $7, $8) on conflict do nothing`,
    [`job-${booking.id}-${taskType}`, booking.id, assigneeId, title, taskType, startsAt, endsAt, location],
  );
}

// Called once the deposit is confirmed and the slot is free: the staff saved on the booking get their jobs,
// and one reminder is planned before the earliest milestone.
async function planBookingWork(client, booking) {
  if (booking.makeup_id) {
    await addJob(client, {
      booking,
      taskType: 'makeup',
      assigneeId: booking.makeup_id,
      title: 'Trang điểm',
      startsAt: booking.makeup_starts_at,
      endsAt: booking.makeup_ends_at,
      location: 'Phòng trang điểm',
    });
  }
  const { rows } = await client.query('select name from studio_resources where id = $1', [booking.room_id]);
  await addJob(client, {
    booking,
    taskType: 'shoot',
    assigneeId: booking.photographer_id,
    title: 'Chụp ảnh',
    startsAt: booking.shoot_starts_at,
    endsAt: booking.shoot_ends_at,
    location: rows[0].name,
  });

  const milestone = booking.makeup_starts_at ?? booking.shoot_starts_at;
  const hours = await getReminderOffsetHours(client);
  const when = new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'Asia/Ho_Chi_Minh',
  });
  await client.query(
    `insert into reminders (id, booking_id, scheduled_at, milestone_at, message)
     values ($1, $2, $3, $4, $5) on conflict (id) do nothing`,
    [
      `rem-${booking.id}`,
      booking.id,
      new Date(milestone.getTime() - hours * 3600 * 1000),
      milestone,
      `Lịch ${booking.id}: ${booking.makeup_starts_at ? 'trang điểm' : 'chụp ảnh'} lúc ${when.format(milestone)}.`,
    ],
  );
}

async function jobOfType(client, bookingId, taskType) {
  const { rows } = await client.query(
    "select * from jobs where booking_id = $1 and task_type = $2 and status <> 'cancelled'",
    [bookingId, taskType],
  );
  return rows[0] || null;
}

module.exports = { addJob, planBookingWork, jobOfType };
