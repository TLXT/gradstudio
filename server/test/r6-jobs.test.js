'use strict';
// Red first (#35, R6). Contract: docs/api/08-jobs.md. GS-1031 is the Linh booking with an edit job already in the seed.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const ph = require('./pay-helpers');

let helpers;
let db;
let app;
const as = (n) => helpers.api(helpers.tokenFor(n));
before(async () => {
  helpers = require('./helpers');
  db = require('../src/db');
  await helpers.resetDb();
  app = await helpers.startApp();
  ph.setBaseUrl(() => app.baseUrl);
});
after(async () => {
  if (app) await app.close();
  if (db) await db.close();
});

async function depositPaid() {
  const s = (await as('linh').post('/bookings/GS-1024/payments', { kind: 'deposit' })).body;
  const r = await as('linh').post(`/payments/${s.id}/gateway-result`, ph.gatewayResult(s));
  assert.equal(r.status, 200, 'control: deposit confirmed');
}

test('R6 job status moves pending -> in_progress -> completed; a jump is 409 and changes nothing', async () => {
  await depositPaid();
  const id = 'job-GS-1024-shoot';
  const jump = await as('tuan').patch(`/jobs/${id}`, { status: 'completed' });
  assert.equal(jump.status, 409);
  assert.equal(jump.body.error.code, 'JOB_NOT_EDITABLE');
  assert.equal((await as('tuan').get(`/jobs/${id}`)).body.status, 'pending');
  const a = await as('tuan').patch(`/jobs/${id}`, { status: 'in_progress' });
  assert.equal(a.status, 200);
  const b = await as('tuan').patch(`/jobs/${id}`, { status: 'completed' });
  assert.equal(b.status, 200);
  assert.equal(b.body.status, 'completed');
});

test('R6 the 70% balance is refused until photos were shot and selected, then accepted', async () => {
  await helpers.resetDb();
  await depositPaid();
  const early = await as('linh').post('/bookings/GS-1024/payments', { kind: 'balance' });
  assert.equal(early.status, 409);
  assert.equal(early.body.error.code, 'PAYMENT_NOT_ELIGIBLE');
  await as('tuan').patch('/jobs/job-GS-1024-shoot', { status: 'in_progress' });
  await as('tuan').patch('/jobs/job-GS-1024-shoot', { status: 'completed' });
  const up = await ph.upload(helpers.tokenFor('tuan'), 'job-GS-1024-shoot');
  assert.equal(up.status, 201, 'control: preview upload works');
  const none = await as('linh').post('/bookings/GS-1024/payments', { kind: 'balance' });
  assert.equal(none.status, 409, 'no selection yet');
  const sel = await as('linh').put('/bookings/GS-1024/gallery/selection', { photoIds: [up.body.id] });
  assert.equal(sel.status, 200);
  const ok = await as('linh').post('/bookings/GS-1024/payments', { kind: 'balance' });
  assert.equal(ok.status, 201);
  assert.equal(ok.body.amount, 1260000);
});

test('R6 quick receive needs both payments and a final link, and then completes the booking', async () => {
  await helpers.resetDb();
  const early = await as('linh').post('/bookings/GS-1024/receive');
  assert.equal(early.status, 409);
  assert.equal(early.body.error.code, 'DELIVERY_NOT_READY');
  const ok = await as('linh').post('/bookings/GS-1032/receive'); // seed: fully paid, link saved
  assert.equal(ok.status, 200);
  assert.equal(ok.body.bookingStatus, 'completed');
  assert.ok(ok.body.finalFileUrl);
});

// Contract: docs/api/03-chat.md, the conversation status table.
test('R6 receiving the photos also completes the conversation of the booking, and only that one', async () => {
  await helpers.resetDb();
  const statuses = async () =>
    Object.fromEntries((await as('thao').get('/conversations')).body.map((c) => [c.id, c.status]));
  const start = await statuses();
  assert.equal(start['conv-seed-GS-1032'], 'confirmed', 'control: not completed yet');
  assert.equal((await as('linh').post('/bookings/GS-1032/receive')).status, 200, 'control: received');
  assert.deepEqual(await statuses(), { ...start, 'conv-seed-GS-1032': 'completed' });
  const filtered = await as('thao').get('/conversations?status=completed');
  assert.deepEqual(
    filtered.body.map((c) => c.id),
    ['conv-seed-GS-1032'],
  );
  const thanks = await as('linh').post('/conversations/conv-seed-GS-1032/messages', { text: 'Cảm ơn studio.' });
  assert.equal(thanks.status, 201);
  assert.equal((await statuses())['conv-seed-GS-1032'], 'completed', 'a later message keeps it completed');
});
