'use strict';
// Worker consumer tests before implementation. Real local SMTP packets and
// Tan's pinned schema; this does not prove production integration of #35.
const { test, before, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const nodemailer = require('nodemailer');
const { smtpCapture, messageText } = require('./fixtures/smtp-capture');
const { startApp, resetDb, api, tokenFor, assertDisposableDb } = require('./helpers');
const db = require('../src/db');
const serverDir = path.resolve(__dirname, '..');
const due = '2026-10-26T13:00:00+07:00';
let app;
let smtp;

async function reminder(id = 'rem-r9', overrides = {}) {
  await db.query(
    `insert into reminders (id,booking_id,scheduled_at,milestone_at,channels,message)
    values ($1,$2,$3,$4,$5,$6)`,
    [
      id,
      'GS-1031',
      overrides.scheduledAt || due,
      '2026-10-27T13:00:00+07:00',
      overrides.channels || ['account', 'email'],
      'Nhắc lịch kiểm thử.',
    ],
  );
}
function worker(now = due) {
  return new Promise((resolve, reject) => {
    // Override SMTP and clock in a child process; never load cloud .env here.
    const child = spawn(process.execPath, ['src/send-reminders.js'], {
      cwd: serverDir,
      env: {
        ...process.env,
        APP_NOW: now,
        SMTP_HOST: '127.0.0.1',
        SMTP_PORT: String(smtp.port),
        SMTP_SECURE: 'false',
        SMTP_USER: '',
        SMTP_PASS: '',
        MAIL_FROM: 'GradStudio <studio@gradstudio.test>',
      },
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
    });
    let output = '';
    const timeout = setTimeout(() => {
      child.kill();
      reject(new Error('Reminder worker did not exit within 20 seconds'));
    }, 20000);
    const collect = (chunk) => {
      output = (output + chunk.toString('utf8')).slice(-32000);
    };
    child.stdout.on('data', collect);
    child.stderr.on('data', collect);
    child.once('error', (error) => {
      clearTimeout(timeout);
      reject(error);
    });
    child.once('close', (code) => {
      clearTimeout(timeout);
      resolve({ code, output });
    });
  });
}
function success(result) {
  assert.equal(
    result.code,
    0,
    'SMTP worker must exit successfully; missing entrypoint/module is infrastructure RED, not business RED.',
  );
}
const row = async () => (await db.query('select * from reminders where id=$1', ['rem-r9'])).rows[0];
before(async () => {
  assertDisposableDb();
  app = await startApp();
  smtp = await smtpCapture();
});
beforeEach(async () => {
  if (!app || !smtp) return;
  await resetDb();
  const schema = fs.readFileSync(
    path.resolve(__dirname, '../../checks/pa4/nguyen/fixtures/tan-reminders-schema.sql'),
    'utf8',
  );
  await db.query(schema);
  smtp.messages.length = 0;
  smtp.setRejectData(false);
  const control = await api(tokenFor('thao')).get('/bookings/GS-1031');
  assert.equal(control.status, 200);
  assert.equal(control.body.status, 'booked');
});
after(async () => {
  if (smtp) await smtp.close();
  if (app) await app.close();
  await db.close();
});

test('R9 test harness receives a real Nodemailer SMTP message over loopback', async () => {
  const transport = nodemailer.createTransport({ host: '127.0.0.1', port: smtp.port, secure: false });
  try {
    await transport.sendMail({
      from: 'studio@gradstudio.test',
      to: 'linh@gradstudio.test',
      subject: 'Fixture check',
      text: 'SMTP fixture works',
    });
    assert.equal(smtp.messages.length, 1);
    assert.match(messageText(smtp.messages[0]), /SMTP fixture works/);
  } finally {
    transport.close();
  }
  // A passing harness is NOT a passing reminder worker.
});

test('R9 sends a due reminder to the booking owner with booking code, local time and location', async () => {
  await reminder();
  success(await worker());
  assert.equal(smtp.messages.length, 1);
  assert.ok(smtp.messages[0].envelope.some((line) => /RCPT TO:<linh@gradstudio\.test>/i.test(line)));
  const body = messageText(smtp.messages[0]);
  assert.match(body, /GS-1031/);
  assert.match(body, /13:00/);
  assert.match(body, /Phòng B/);
  const saved = await row();
  assert.equal(saved.email_status, 'sent');
  assert.equal(new Date(saved.sent_at).getTime(), Date.parse(due));
});

test('R9 repeated runs do not resend and a settings change does not retime an existing reminder', async () => {
  await reminder();
  const initial = await row();
  const updated = await api(tokenFor('superadmin')).put('/settings', {
    openingHours: { opensAt: '08:00', closesAt: '19:00' },
    reminderOffsetHours: 48,
  });
  assert.equal(updated.status, 200);
  success(await worker());
  success(await worker());
  assert.equal(smtp.messages.length, 1);
  assert.equal((await row()).scheduled_at.getTime(), initial.scheduled_at.getTime());
});

test('R9 skips future reminders and cancelled bookings rather than sending or marking them sent', async () => {
  await reminder();
  success(await worker('2026-10-26T12:59:59+07:00'));
  assert.equal(smtp.messages.length, 0);
  assert.equal((await row()).email_status, 'pending');
  // Fixture state only; this is not an R7 cancellation integration test.
  await db.query('update bookings set status=$1 where id=$2', ['cancelled', 'GS-1031']);
  success(await worker());
  assert.equal(smtp.messages.length, 0);
  assert.notEqual((await row()).email_status, 'sent');
});

test('R9 records a failed SMTP delivery without sent_at and allows a later successful retry', async () => {
  await reminder();
  success(await worker()); // success control before testing an SMTP rejection
  smtp.messages.length = 0;
  await db.query('update reminders set email_status=$1,sent_at=null where id=$2', ['pending', 'rem-r9']);
  smtp.setRejectData(true);
  const failed = await worker();
  assert.equal(failed.code, 1);
  assert.equal(smtp.messages.length, 0);
  assert.equal((await row()).email_status, 'failed');
  assert.equal((await row()).sent_at, null);
  smtp.setRejectData(false);
  success(await worker());
  assert.equal(smtp.messages.length, 1);
  assert.equal((await row()).email_status, 'sent');
});

test('R9 concurrent workers send only one email for the same due reminder', async () => {
  await reminder();
  const results = await Promise.all([worker(), worker()]);
  results.forEach(success);
  assert.equal(smtp.messages.length, 1);
  assert.equal((await row()).email_status, 'sent');
});

test('R9 does not send an account-only reminder through SMTP', async () => {
  await reminder();
  success(await worker());
  smtp.messages.length = 0;
  await db.query('delete from reminders where id=$1', ['rem-r9']);
  await reminder('rem-r9', { channels: ['account'] });
  success(await worker());
  assert.equal(smtp.messages.length, 0);
  assert.notEqual((await row()).email_status, 'sent');
});
