'use strict';

// Email slice only. Reminder schema, scheduling and account API belong to Tan.
const nodemailer = require('nodemailer');
const config = require('../../config/env');
const db = require('../../db');

function createTransport() {
  const smtp = config.smtp;
  if (Boolean(smtp.user) !== Boolean(smtp.pass)) {
    throw new Error('SMTP_USER and SMTP_PASS must be configured together.');
  }
  const loopback = ['localhost', '127.0.0.1', '::1', '[::1]'].includes(smtp.host.toLowerCase());
  return nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    requireTLS: !smtp.secure && !loopback,
    tls: { rejectUnauthorized: true },
    ...(smtp.user ? { auth: { user: smtp.user, pass: smtp.pass } } : {}),
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 10000,
    disableFileAccess: true,
    disableUrlAccess: true,
  });
}

function localDateTime(value) {
  return new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(value));
}

async function deliver(client, candidate, now, transport) {
  // Lock ordering matches booking changes: booking first, then reminder.
  // SMTP is bounded by timeouts; keeping these locks prevents concurrent sends
  // and lets cancellation/rescheduling serialize with this delivery.
  const booking = (await client.query('select * from bookings where id=$1 for update', [candidate.booking_id])).rows[0];
  const reminder = (await client.query('select * from reminders where id=$1 for update', [candidate.id])).rows[0];
  if (
    !booking ||
    !reminder ||
    reminder.booking_id !== booking.id ||
    booking.status !== 'booked' ||
    !['pending', 'failed'].includes(reminder.email_status) ||
    !reminder.channels.includes('email') ||
    new Date(reminder.scheduled_at) > now
  )
    return 'skipped';

  const owner = (await client.query('select name,email from users where id=$1', [booking.customer_id])).rows[0];
  const room = (await client.query('select name from studio_resources where id=$1', [booking.room_id])).rows[0];
  if (!owner || !owner.email || !room) {
    await client.query("update reminders set email_status='failed',sent_at=null where id=$1", [reminder.id]);
    return 'failed';
  }
  const startsAt = booking.makeup_starts_at || booking.shoot_starts_at;
  let accepted;
  try {
    const result = await transport.sendMail({
      from: config.smtp.from,
      to: owner.email,
      subject: `GradStudio — Nhắc lịch ${booking.id}`,
      text:
        `Xin chào ${owner.name},\n\n${reminder.message}\n` +
        `Mã booking: ${booking.id}\nThời gian có mặt: ${localDateTime(startsAt)} (giờ Việt Nam)\n` +
        `Giờ chụp: ${localDateTime(booking.shoot_starts_at)} (giờ Việt Nam)\nĐịa điểm: ${room.name}\n`,
    });
    accepted = result.accepted && result.accepted.length > 0;
  } catch (_) {
    // Persist failure without logging SMTP replies, addresses or credentials.
    accepted = false;
  }
  if (!accepted) {
    await client.query("update reminders set email_status='failed',sent_at=null where id=$1", [reminder.id]);
    return 'failed';
  }
  // Never retry SMTP inside this transaction after acceptance. A crash between
  // SMTP acceptance and DB commit is an unavoidable duplicate-delivery window.
  await client.query("update reminders set email_status='sent',sent_at=$2 where id=$1", [reminder.id, now]);
  return 'sent';
}

async function sendDueReminders() {
  const now = config.now();
  // Snapshot the batch once: a failed message is retried only on a later run.
  // Missing peer schema is an error, never a silently successful empty batch.
  const candidates = (
    await db.query(
      `select id,booking_id from reminders
    where email_status in ('pending','failed') and 'email'=any(channels) and scheduled_at <= $1
    order by scheduled_at,id`,
      [now],
    )
  ).rows;
  const transport = createTransport();
  const counts = { sent: 0, failed: 0, skipped: 0 };
  try {
    for (const candidate of candidates) {
      const outcome = await db.tx((client) => deliver(client, candidate, now, transport));
      counts[outcome] += 1;
    }
    return counts;
  } finally {
    transport.close();
  }
}

module.exports = { sendDueReminders };
