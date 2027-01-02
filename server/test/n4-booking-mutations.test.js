'use strict';
// Contract consumer tests before R7 implementation. Covers pending bookings,
// final-link and mutation access. Booked reschedule/jobs/reminders integration
// still requires Tan's real modules, NOT fabricated tables or adapters.
const { test, before, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');
const { startApp, resetDb, api, tokenFor, assertDisposableDb } = require('./helpers');
const db = require('../src/db');
let app;
const admin = () => api(tokenFor('thao'));
const path = (id) => `/bookings/${id}`;
const at = (day, time) => `2026-10-${day}T${time}:00+07:00`;
const schedule = (day = '30', start = '14:00', end = '16:00', makeup = '13:00') => ({
  makeup: { staffId: 'staff-mai', startsAt: at(day, makeup), endsAt: at(day, start) },
  shoot: { staffId: 'staff-tuan', roomId: 'room-b', startsAt: at(day, start), endsAt: at(day, end) },
});
function status(response, expected = 200) {
  assert.equal(
    response.status,
    expected,
    `Expected HTTP ${expected}, got ${response.status}; 404 is infrastructure RED.`,
  );
}
const snapshot = async (id) => (await db.query('select * from bookings where id=$1', [id])).rows[0];
before(async () => {
  assertDisposableDb();
  app = await startApp();
});
beforeEach(async () => {
  if (app) await resetDb();
});
after(async () => {
  if (app) await app.close();
  await db.close();
});

test('R7 reschedules a pending booking without holding the new slot and both roles read the new schedule', async () => {
  const next = schedule();
  const changed = await admin().patch(path('GS-1024') + '/schedule', { schedule: next });
  status(changed);
  assert.equal(changed.body.status, 'pending_deposit');
  assert.equal(Date.parse(changed.body.schedule.shoot.startsAt), Date.parse(next.shoot.startsAt));
  const own = await api(tokenFor('linh')).get(path('GS-1024'));
  status(own);
  assert.deepEqual(own.body.schedule, changed.body.schedule);
  const check = await admin().post('/schedule/check', { schedule: next });
  status(check);
  assert.equal(check.body.available, true, 'A pending booking must not acquire a slot');
  await app.close();
  app = await startApp();
  const reloaded = await admin().get(path('GS-1024'));
  status(reloaded);
  assert.deepEqual(reloaded.body.schedule, changed.body.schedule);
});

test('R7 rejects a clash without partial booking updates after a valid reschedule control', async () => {
  status(await admin().patch(path('GS-1024') + '/schedule', { schedule: schedule() }));
  const previous = await snapshot('GS-1031');
  const response = await admin().patch(path('GS-1031') + '/schedule', {
    schedule: schedule('24', '09:00', '11:00', '08:00'),
  });
  status(response, 409);
  assert.equal(response.body.error.code, 'RESOURCE_CONFLICT');
  assert.ok(response.body.error.conflicts.some((item) => item.resourceId === 'staff-mai'));
  assert.deepEqual(await snapshot('GS-1031'), previous);
  // Jobs/reminders rollback is a separate full integration requirement.
});

test('R7 cancels a pending booking once and rejects further schedule/cancel changes', async () => {
  const response = await admin().post(path('GS-1024') + '/cancel');
  status(response);
  assert.equal(response.body.status, 'cancelled');
  const previous = await snapshot('GS-1024');
  status(await admin().post(path('GS-1024') + '/cancel'), 409);
  status(await admin().patch(path('GS-1024') + '/schedule', { schedule: schedule() }), 409);
  assert.deepEqual(await snapshot('GS-1024'), previous);
});

test('R7 final-link validates URLs and unknown fields, and saving alone never completes the booking', async () => {
  const endpoint = path('GS-1032') + '/final-link';
  const saved = await admin().patch(endpoint, { finalFileUrl: ' /demo/gs-1027-final.webp ' });
  status(saved);
  assert.equal(saved.body.finalFileUrl, '/demo/gs-1027-final.webp');
  assert.equal(saved.body.status, 'booked');
  const beforeRow = await snapshot('GS-1032');
  for (const value of [
    '',
    '//example.test/other',
    'javascript:alert(1)',
    'http://example.test/other',
    '/demo/\nother',
    'x'.repeat(2049),
    null,
  ]) {
    const bad = await admin().patch(endpoint, { finalFileUrl: value });
    status(bad, 400);
    assert.equal(typeof bad.body.error.fieldErrors.finalFileUrl, 'string');
    assert.deepEqual(await snapshot('GS-1032'), beforeRow);
  }
  status(await admin().patch(endpoint, { finalFileUrl: '/demo/gs-1027-final.webp', photosReady: true }), 400);
  const customer = await api(tokenFor('linh')).get(path('GS-1032'));
  status(customer);
  assert.equal(Object.hasOwn(customer.body, 'finalFileUrl'), false);
  // The gallery receive action is owned by Tan, not simulated here.
});

test('R7 final-link requires both payments and ready photos and preserves unrelated bookings', async () => {
  status(await admin().patch(path('GS-1032') + '/final-link', { finalFileUrl: '/demo/gs-1027-final.webp' }));
  for (const id of ['GS-1024', 'GS-1031']) {
    const beforeRow = await snapshot(id);
    status(await admin().patch(path(id) + '/final-link', { finalFileUrl: '/demo/gs-1027-final.webp' }), 409);
    assert.deepEqual(await snapshot(id), beforeRow);
  }
});

test('S4 booking mutations require Admin and reject missing entities without modifying data', async () => {
  status(await admin().patch(path('GS-1024') + '/schedule', { schedule: schedule() }));
  const previous = (await db.query('select * from bookings order by id')).rows;
  for (const [role, expected] of [
    [null, 401],
    ['linh', 403],
    ['customer2', 403],
    ['mai', 403],
    ['superadmin', 403],
  ]) {
    const caller = api(role ? tokenFor(role) : undefined);
    for (const response of [
      await caller.patch(path('GS-1024') + '/schedule', { schedule: schedule() }),
      await caller.post(path('GS-1024') + '/cancel'),
      await caller.patch(path('GS-1032') + '/final-link', { finalFileUrl: '/demo/gs-1027-final.webp' }),
    ])
      status(response, expected);
  }
  status(await admin().post(path('GS-UNKNOWN') + '/cancel'), 404);
  assert.deepEqual((await db.query('select * from bookings order by id')).rows, previous);
});

test('PA6 #72 rejects rescheduling a fully paid booking without changing it or its work', async () => {
  const id = 'GS-1032';
  const before = await snapshot(id);
  const jobs = () => db.query('select * from jobs where booking_id=$1 order by id', [id]);
  const reminders = () => db.query('select * from reminders where booking_id=$1 order by id', [id]);
  const beforeJobs = (await jobs()).rows;
  const beforeReminders = (await reminders()).rows;
  assert.equal(before.balance_status, 'paid');
  assert.ok(beforeJobs.some((job) => job.task_type === 'shoot' && job.status === 'completed'));

  const response = await admin().patch(path(id) + '/schedule', { schedule: schedule() });
  status(response, 409);
  assert.equal(response.body.error.code, 'CONFLICT');
  assert.match(response.body.error.message, /đã thanh toán đủ/i);
  assert.deepEqual(await snapshot(id), before);
  assert.deepEqual((await jobs()).rows, beforeJobs);
  assert.deepEqual((await reminders()).rows, beforeReminders);
});

test('PA6 #72 still allows cancelling a fully paid booked booking', async () => {
  const id = 'GS-1032';
  assert.equal((await snapshot(id)).balance_status, 'paid');
  const response = await admin().post(path(id) + '/cancel');
  status(response);
  assert.equal(response.body.status, 'cancelled');
});
