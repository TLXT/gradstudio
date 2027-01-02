'use strict';
// Contract 773d34c. Real owner schemas and HTTP; no stub work adapter.
const { test, before, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');
const { startApp, resetDb, api, tokenFor, assertDisposableDb } = require('./helpers');
const config = require('../src/config/env');
const db = require('../src/db');
let app;
const admin = () => api(tokenFor('thao'));
const at = (day, hour) => `2026-10-${day}T${hour}:00:00+07:00`;
const schedule = (day = '30', makeup = true) => ({
  makeup: makeup ? { staffId: 'staff-mai', startsAt: at(day, '13'), endsAt: at(day, '14') } : null,
  shoot: { staffId: 'staff-tuan', roomId: 'room-b', startsAt: at(day, '14'), endsAt: at(day, '16') },
});
const change = (id = 'GS-1031', value = schedule()) => admin().patch(`/bookings/${id}/schedule`, { schedule: value });
function status(response, expected = 200) {
  assert.equal(response.status, expected, JSON.stringify(response.body));
  return response.body;
}
async function snapshot(id = 'GS-1031') {
  return {
    booking: (await db.query('select * from bookings where id=$1', [id])).rows,
    jobs: (await db.query('select * from jobs where booking_id=$1 order by id', [id])).rows,
    reminders: (await db.query('select * from reminders where booking_id=$1 order by id', [id])).rows,
  };
}
before(async () => {
  assertDisposableDb();
  app = await startApp();
});
beforeEach(async () => {
  await resetDb();
  // The jobs and reminders tables now come from the #35 modules; start these bookings without seeded work.
  await db.query('delete from gallery_selections');
  await db.query('delete from previews');
  await db.query('delete from jobs');
  await db.query('delete from reminders');
  for (const id of ['GS-1031', 'GS-1033']) {
    await db.query(
      `insert into jobs (id,booking_id,assignee_id,title,task_type,starts_at,ends_at)
      select 'job-'||id||'-shoot',id,'staff-tuan','Chụp ảnh','shoot',shoot_starts_at,shoot_ends_at from bookings where id=$1`,
      [id],
    );
    await db.query(
      `insert into reminders (id,booking_id,scheduled_at,milestone_at,message)
      select 'rem-'||id,id,makeup_starts_at-interval '24 hours',makeup_starts_at,'Nhắc lịch cũ' from bookings where id=$1`,
      [id],
    );
  }
  // Existing pending mutation proves real routing/auth/DB before booked rules.
  status(await change('GS-1024'));
});
after(async () => {
  if (app) await app.close();
  await db.close();
});

test('R7 booked reschedule synchronizes owner jobs/reminders with latest offset and leaves other bookings intact', async () => {
  const other = await snapshot('GS-1033');
  status(
    await api(tokenFor('superadmin')).put('/settings', {
      openingHours: { opensAt: '08:00', closesAt: '19:00' },
      reminderOffsetHours: 48,
    }),
  );
  const initial = await snapshot();
  assert.equal(initial.reminders[0].milestone_at - initial.reminders[0].scheduled_at, 24 * 3600000);
  status(await change());
  const saved = await snapshot();
  assert.equal(saved.booking[0].status, 'booked');
  assert.equal(saved.jobs.length, 2);
  assert.equal(saved.jobs.find((j) => j.task_type === 'makeup').assignee_id, 'staff-mai');
  assert.equal(saved.jobs.find((j) => j.task_type === 'shoot').id, initial.jobs[0].id);
  assert.ok(saved.jobs.every((j) => j.status === 'pending'));
  assert.equal(saved.reminders[0].milestone_at.getTime(), Date.parse(at('30', '13')));
  assert.equal(saved.reminders[0].scheduled_at.getTime(), Date.parse(at('28', '13')));
  assert.match(saved.reminders[0].message, /GS-1031/);
  assert.equal(saved.reminders[0].email_status, 'pending');
  assert.deepEqual(await snapshot('GS-1033'), other);
  const old = schedule('27');
  assert.equal(status(await admin().post('/schedule/check', { schedule: old })).available, true);
  assert.equal(status(await admin().post('/schedule/check', { schedule: schedule() })).available, false);
});

test('R7 booked clash and real reminder write failure roll back booking/jobs/reminders together', async () => {
  status(await change());
  let before = await snapshot();
  const clash = schedule('24');
  clash.makeup.startsAt = at('24', '08');
  clash.makeup.endsAt = at('24', '09');
  clash.shoot.startsAt = at('24', '09');
  clash.shoot.endsAt = at('24', '11');
  status(await change('GS-1031', clash), 409);
  assert.deepEqual(await snapshot(), before);
  await db.query(`create function reject_r7_reminder() returns trigger language plpgsql as $$
    begin raise exception 'R7 injected write failure'; end $$;
    create trigger r7_failure before update on reminders for each row execute function reject_r7_reminder()`);
  status(await change('GS-1031', schedule('31')), 503);
  assert.deepEqual(await snapshot(), before);
});

test('R7 booked cancel releases resources and cancels only its work, preserves sent history and rejects repeat', async () => {
  status(await change());
  await db.query("update reminders set email_status='sent',sent_at=$2 where booking_id=$1", ['GS-1031', config.now()]);
  const before = await snapshot();
  const other = await snapshot('GS-1033');
  assert.equal(status(await admin().post('/bookings/GS-1031/cancel')).status, 'cancelled');
  const saved = await snapshot();
  assert.ok(saved.jobs.every((j) => j.status === 'cancelled'));
  assert.ok(saved.reminders.every((r) => r.email_status === 'cancelled'));
  assert.deepEqual(saved.reminders[0].sent_at, before.reminders[0].sent_at);
  assert.deepEqual(await snapshot('GS-1033'), other);
  assert.equal(status(await admin().post('/schedule/check', { schedule: schedule() })).available, true);
  status(await admin().post('/bookings/GS-1031/cancel'), 409);
  assert.deepEqual(await snapshot(), saved);
});

test('R7 makeup removal/restoration and actual resource user mapping synchronize without duplicating jobs', async () => {
  status(await change());
  await db.query(
    "insert into studio_resources (id,name,kind,user_id) values ('makeup-alias','Mai alias','makeup','staff-mai')",
  );
  status(await change('GS-1031', schedule('30', false)));
  assert.equal((await snapshot()).jobs.find((j) => j.task_type === 'makeup').status, 'cancelled');
  const next = schedule('31');
  next.makeup.staffId = 'makeup-alias';
  status(await change('GS-1031', next));
  const saved = await snapshot();
  assert.equal(saved.jobs.filter((j) => j.task_type === 'makeup').length, 1);
  assert.equal(saved.jobs.find((j) => j.task_type === 'makeup').assignee_id, 'staff-mai');
  assert.equal(saved.reminders[0].milestone_at.getTime(), Date.parse(at('31', '13')));
});

// #55. Contract docs/api/08-jobs.md: a job keeps its progress unless its own staff, time or place changes.
const jobOf = (saved, type) => saved.jobs.find((j) => j.task_type === type);
const complete = (id = 'GS-1031') => db.query("update jobs set status='completed' where booking_id=$1", [id]);

test('R7 saving the seeded schedule unchanged keeps the finished shoot', async () => {
  await resetDb();
  assert.equal(jobOf(await snapshot(), 'shoot').status, 'completed');
  status(await change('GS-1031', schedule('27')));
  assert.equal(jobOf(await snapshot(), 'shoot').status, 'completed');
});

test('R7 only the job whose own schedule changed goes back to pending', async () => {
  status(await change());
  await complete();
  const makeupMoved = schedule();
  makeupMoved.makeup.startsAt = at('30', '12');
  status(await change('GS-1031', makeupMoved));
  let saved = await snapshot();
  assert.equal(jobOf(saved, 'makeup').status, 'pending');
  assert.equal(jobOf(saved, 'shoot').status, 'completed');

  await complete();
  const shootMoved = structuredClone(makeupMoved);
  shootMoved.shoot.endsAt = at('30', '17');
  status(await change('GS-1031', shootMoved));
  saved = await snapshot();
  assert.equal(jobOf(saved, 'makeup').status, 'completed');
  assert.equal(jobOf(saved, 'shoot').status, 'pending');
});

test('R7 a job moved to another room or person goes back to pending', async () => {
  await db.query("insert into studio_resources (id,name,kind) values ('room-r7','Phòng R7','room')");
  await db.query(
    "insert into studio_resources (id,name,kind,user_id) values ('makeup-other','Người khác','makeup','staff-tuan')",
  );
  status(await change());
  await complete();
  const next = schedule();
  next.shoot.roomId = 'room-r7';
  status(await change('GS-1031', next));
  let saved = await snapshot();
  assert.equal(jobOf(saved, 'shoot').status, 'pending');
  assert.equal(jobOf(saved, 'shoot').location, 'Phòng R7');
  assert.equal(jobOf(saved, 'makeup').status, 'completed');

  await complete();
  next.makeup.staffId = 'makeup-other';
  status(await change('GS-1031', next));
  saved = await snapshot();
  assert.equal(jobOf(saved, 'makeup').status, 'pending');
  assert.equal(jobOf(saved, 'makeup').assignee_id, 'staff-tuan');
  assert.equal(jobOf(saved, 'shoot').status, 'completed');
});

test('R7 makeup removed then added back at the same time starts again from pending', async () => {
  status(await change());
  await complete();
  status(await change('GS-1031', schedule('30', false)));
  assert.equal(jobOf(await snapshot(), 'makeup').status, 'cancelled');
  status(await change());
  const saved = await snapshot();
  assert.equal(jobOf(saved, 'makeup').status, 'pending');
  assert.equal(jobOf(saved, 'shoot').status, 'completed');
});

test('R7 two booked reschedules competing for the same slot commit only one aggregate', async () => {
  const results = await Promise.all([change('GS-1031'), change('GS-1033')]);
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 409]);
  const loser = results[0].status === 409 ? 'GS-1031' : 'GS-1033';
  assert.equal((await snapshot(loser)).reminders[0].message, 'Nhắc lịch cũ');
});

test('R7 missing work schema returns 503 and wrong role cannot mutate the aggregate', async () => {
  status(await change());
  const before = await snapshot();
  status(await api(tokenFor('linh')).patch('/bookings/GS-1031/schedule', { schedule: schedule('31') }), 403);
  assert.deepEqual(await snapshot(), before);
  await db.query('alter table reminders rename to r7_hidden_reminders');
  status(await change('GS-1031', schedule('31')), 503);
  assert.deepEqual((await db.query('select * from bookings where id=$1', ['GS-1031'])).rows, before.booking);
});

test('PA6 #71 keeps the completed GS-1033 shoot when admin cancels the booking', async () => {
  await resetDb();
  const id = 'GS-1033';
  await db.query(
    `insert into jobs (id, booking_id, assignee_id, title, task_type, status)
     values ($1, $3, 'staff-mai', 'Makeup', 'makeup', 'pending'),
            ($2, $3, 'staff-tuan', 'Edit', 'edit', 'in_progress')`,
    ['job-GS-1033-makeup', 'job-GS-1033-edit', id],
  );
  const before = await snapshot(id);
  const shoot = jobOf(before, 'shoot');
  assert.equal(shoot.status, 'completed');

  assert.equal(status(await admin().post('/bookings/GS-1033/cancel')).status, 'cancelled');
  const saved = await snapshot(id);
  assert.equal(jobOf(saved, 'makeup').status, 'cancelled');
  assert.equal(jobOf(saved, 'edit').status, 'cancelled');
  const staffJobs = status(await api(tokenFor('tuan')).get('/me/jobs'));
  assert.equal(staffJobs.find((job) => job.id === shoot.id).status, 'completed');
  assert.deepEqual(jobOf(saved, 'shoot'), shoot);
});
