'use strict';
// Red first (#35, S4 for jobs, photos and files). GS-1024 belongs to Linh; tuan is its photographer.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const ph = require('./pay-helpers');

let helpers;
let db;
let app;
let preview;
const as = (n) => helpers.api(helpers.tokenFor(n));
const JOB = 'job-GS-1024-shoot';
before(async () => {
  helpers = require('./helpers');
  db = require('../src/db');
  await helpers.resetDb();
  app = await helpers.startApp();
  ph.setBaseUrl(() => app.baseUrl);
  const s = (await as('linh').post('/bookings/GS-1024/payments', { kind: 'deposit' })).body;
  await as('linh').post(`/payments/${s.id}/gateway-result`, ph.gatewayResult(s));
  await as('tuan').patch(`/jobs/${JOB}`, { status: 'in_progress' });
  await as('tuan').patch(`/jobs/${JOB}`, { status: 'completed' });
  preview = (await ph.upload(helpers.tokenFor('tuan'), JOB)).body;
});
after(async () => {
  if (app) await app.close();
  if (db) await db.close();
});

test("S4 staff3 cannot read or edit tuan's job, nor add a preview to GS-1024", async () => {
  assert.equal((await as('tuan').get(`/jobs/${JOB}`)).status, 200, 'control: the assignee can');
  assert.equal((await as('staff3').get(`/jobs/${JOB}`)).status, 404);
  assert.equal((await as('staff3').patch(`/jobs/${JOB}`, { status: 'in_progress' })).status, 404);
  const up = await ph.upload(helpers.tokenFor('staff3'), JOB);
  assert.equal(up.status, 404);
});

test("S4 job lists show only the caller's own jobs", async () => {
  const list = await as('tuan').get('/me/jobs');
  assert.equal(list.status, 200, 'control: staff can list jobs');
  const mine = list.body;
  assert.ok(mine.length > 0 && mine.every((j) => j.assigneeId === 'staff-tuan'));
  assert.deepEqual(
    (await as('staff3').get('/me/jobs')).body.filter((j) => j.bookingId === 'GS-1024'),
    [],
  );
  assert.equal((await as('linh').get('/me/jobs')).status, 403, 'a customer is not staff');
});

test('S4 preview files open for the customer and staff of GS-1024 only', async () => {
  assert.ok(preview.url, 'control: the assignee could upload a preview');
  const get = (token) =>
    fetch(`${app.baseUrl}${preview.url}`, { headers: token ? { authorization: `Bearer ${token}` } : {} });
  assert.equal((await get(helpers.tokenFor('linh'))).status, 200, 'control: the owner');
  assert.equal((await get(null)).status, 401);
  assert.equal((await get(helpers.tokenFor('customer2'))).status, 404);
  assert.equal((await get(helpers.tokenFor('staff3'))).status, 404);
});

test('S4 customer2 cannot pay a deposit, pay the balance or select photos for GS-1024', async () => {
  assert.equal((await as('linh').get('/bookings/GS-1024/gallery')).status, 200, 'control');
  assert.equal((await as('customer2').post('/bookings/GS-1024/payments', { kind: 'deposit' })).status, 404);
  assert.equal((await as('customer2').post('/bookings/GS-1024/payments', { kind: 'balance' })).status, 404);
  assert.equal(
    (await as('customer2').put('/bookings/GS-1024/gallery/selection', { photoIds: [preview.id] })).status,
    404,
  );
  assert.equal((await as('customer2').get('/bookings/GS-1024/gallery')).status, 404);
});
