'use strict';
// Red first (#35, R4). Needs checkClash / applyBookingTransition from Nguyen (#34).
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const ph = require('./pay-helpers');

let helpers;
let db;
let app;
const linh = () => helpers.api(helpers.tokenFor('linh'));
before(async () => {
  helpers = require('./helpers');
  db = require('../src/db');
  await helpers.resetDb();
  app = await helpers.startApp();
});
after(async () => {
  if (app) await app.close();
  if (db) await db.close();
});

async function pay(bookingId) {
  const s = await linh().post(`/bookings/${bookingId}/payments`, { kind: 'deposit' });
  assert.ok([200, 201].includes(s.status), `session: ${s.status}`);
  return { session: s.body, res: await linh().post(`/payments/${s.body.id}/gateway-result`, ph.gatewayResult(s.body)) };
}

test('R4 a paid deposit on a free slot schedules the booking, assigns staff, creates jobs and a reminder 24h before', async () => {
  const { res } = await pay('GS-1024');
  assert.equal(res.status, 200);
  const b = (await linh().get('/bookings/GS-1024')).body;
  assert.equal(b.status, 'booked');
  assert.equal(b.payment.depositStatus, 'paid');
  const jobs = (await helpers.api(helpers.tokenFor('tuan')).get('/me/jobs')).body;
  const shoot = jobs.find((j) => j.bookingId === 'GS-1024' && j.taskType === 'shoot');
  assert.ok(shoot, 'photographer has a shoot job');
  assert.equal(shoot.assigneeId, 'staff-tuan');
  const rem = (await linh().get('/me/reminders')).body.find((r) => r.bookingId === 'GS-1024');
  assert.ok(rem, 'reminder created');
  assert.equal(Date.parse(rem.milestoneAt) - Date.parse(rem.scheduledAt), 24 * 3600 * 1000);
  assert.equal(rem.emailStatus, 'pending');
});

test('R4 if the person or room was taken meanwhile, the booking stays Cho coc with a reason and nothing is created', async () => {
  await helpers.resetDb();
  // Seed fixtures (docs/handoffs/tan.md): GS-1024 is free; GS-1030 wants Mai on 24/10 08:00-09:00 while Mai is already busy.
  const control = await pay('GS-1024');
  assert.equal(control.res.status, 200, 'control: a deposit on a free slot succeeds');
  const { res } = await pay('GS-1030');
  assert.equal(res.status, 409);
  assert.equal(res.body.error.code, 'RESOURCE_CONFLICT');
  assert.ok(res.body.error.conflicts.length > 0, 'a reason is given');
  assert.equal((await linh().get('/bookings/GS-1030')).body.status, 'pending_deposit');
  const jobs = (await helpers.api(helpers.tokenFor('tuan')).get('/me/jobs')).body;
  assert.equal(jobs.filter((j) => j.bookingId === 'GS-1030').length, 0);
});

test('R4 the shoot job is placed in the room that was booked', async () => {
  await helpers.resetDb();
  await db.query("insert into studio_resources (id,name,kind) values ('room-a','Phòng A','room')");
  await db.query("update bookings set room_id='room-a' where id='GS-1024'");
  const { res } = await pay('GS-1024');
  assert.equal(res.status, 200);
  const jobs = (await helpers.api(helpers.tokenFor('tuan')).get('/me/jobs')).body;
  const shoot = jobs.find((j) => j.bookingId === 'GS-1024' && j.taskType === 'shoot');
  assert.equal(shoot.location, 'Phòng A');
});
