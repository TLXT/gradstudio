'use strict';
// Post-implementation integration checks; not test-first or peer API evidence.
const { test, before, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { startApp, resetDb, api, tokenFor } = require('../../../server/test/helpers');
const { smtpCapture, messageText } = require('../../../server/test/fixtures/smtp-capture');
const config = require('../../../server/src/config/env');
const db = require('../../../server/src/db');
let app, smtp;
const admin = () => api(tokenFor('thao'));
const schedule = day => ({ makeup: { staffId: 'staff-mai', startsAt: `2026-10-${day}T13:00:00+07:00`, endsAt: `2026-10-${day}T14:00:00+07:00` },
  shoot: { staffId: 'staff-tuan', roomId: 'room-b', startsAt: `2026-10-${day}T14:00:00+07:00`, endsAt: `2026-10-${day}T16:00:00+07:00` } });
const change = day => admin().patch('/bookings/GS-1031/schedule', { schedule: schedule(day) });
const ok = result => assert.equal(result.status, 200, JSON.stringify(result.body));
const reminder = async () => (await db.query("select * from reminders where booking_id='GS-1031'")).rows[0];
async function snapshot() {
  return { b: (await db.query("select * from bookings where id='GS-1031'")).rows,
    j: (await db.query("select * from jobs where booking_id='GS-1031' order by id")).rows,
    r: (await db.query("select * from reminders where booking_id='GS-1031' order by id")).rows };
}
function worker(now) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ['src/send-reminders.js'], {
      cwd: path.resolve(__dirname, '../../../server'), windowsHide: true, stdio: 'ignore',
      env: { ...process.env, APP_NOW: now, SMTP_HOST: '127.0.0.1', SMTP_PORT: String(smtp.port), SMTP_SECURE: 'false', SMTP_USER: '', SMTP_PASS: '', MAIL_FROM: 'studio@gradstudio.test' },
    });
    const timer = setTimeout(() => { child.kill(); reject(new Error('Worker timeout')); }, 20000);
    child.on('error', e => { clearTimeout(timer); reject(e); });
    child.on('close', code => { clearTimeout(timer); code === 0 ? resolve() : reject(new Error(`Worker exit ${code}`)); });
  });
}
before(async () => {
  const url = new URL(config.databaseUrl);
  assert.equal(url.hostname, '127.0.0.1'); assert.equal(url.pathname, '/gradstudio_nguyen_test');
  app = await startApp(); smtp = await smtpCapture();
});
beforeEach(async () => {
  await resetDb(); smtp.messages.length = 0;
  for (const module of ['jobs', 'reminders']) await db.query(fs.readFileSync(path.join(__dirname, `fixtures/tan-r7/${module}.sql`), 'utf8'));
});
after(async () => { if (smtp) await smtp.close(); if (app) await app.close(); await db.close(); });

test('R7/R9 real HTTP reschedule replans SMTP due time, resends for a new schedule, and cancellation blocks delivery', async () => {
  ok(await change('30'));
  await worker('2026-10-29T12:59:59+07:00'); assert.equal(smtp.messages.length, 0);
  await worker('2026-10-29T13:00:00+07:00'); assert.equal(smtp.messages.length, 1);
  assert.match(messageText(smtp.messages[0]), /GS-1031/);
  assert.equal((await reminder()).email_status, 'sent');
  await worker('2026-10-29T13:00:00+07:00'); assert.equal(smtp.messages.length, 1);
  ok(await change('31'));
  assert.equal((await reminder()).email_status, 'pending'); assert.equal((await reminder()).sent_at, null);
  await worker('2026-10-30T12:59:59+07:00'); assert.equal(smtp.messages.length, 1);
  await worker('2026-10-30T13:00:00+07:00'); assert.equal(smtp.messages.length, 2);
  ok(await admin().post('/bookings/GS-1031/cancel'));
  await worker('2026-11-01T13:00:00+07:00'); assert.equal(smtp.messages.length, 2);
  assert.equal((await reminder()).email_status, 'cancelled');
});

test('R7 cancellation write failure restores booking, jobs, and reminders while preserving the held slot', async () => {
  ok(await change('30')); const before = await snapshot();
  await db.query(`create function reject_cancel_work() returns trigger language plpgsql as $$
    begin raise exception 'Injected cancel write failure'; end $$;
    create trigger cancel_failure before update on jobs for each row execute function reject_cancel_work()`);
  assert.equal((await admin().post('/bookings/GS-1031/cancel')).status, 503);
  assert.deepEqual(await snapshot(), before);
  const check = await admin().post('/schedule/check', { schedule: schedule('30') }); ok(check);
  assert.equal(check.body.available, false);
});

test('R7 reschedule preserves existing edit work and creates no duplicate makeup/shoot assignments', async () => {
  ok(await change('30'));
  await db.query(`insert into jobs (id,booking_id,assignee_id,title,task_type,status)
    values ('r7-edit','GS-1031','staff-tuan','Chỉnh ảnh','edit','in_progress')`);
  const edit = (await db.query("select * from jobs where id='r7-edit'")).rows[0];
  ok(await change('31'));
  assert.deepEqual((await db.query("select * from jobs where id='r7-edit'")).rows[0], edit);
  assert.equal((await snapshot()).j.length, 3);
});
