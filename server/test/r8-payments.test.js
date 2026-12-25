'use strict';
// Red first (#35, R8). Contract: docs/api/06-payments.md "## Changes" 18/12/2026.
// Each rejection test is paired with a correct request that must succeed, so a 404 for a missing route is not a valid red.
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
  ph.setBaseUrl(() => app.baseUrl);
});
after(async () => {
  if (app) await app.close();
  if (db) await db.close();
});

async function newDeposit(bookingId = 'GS-1024') {
  const res = await linh().post(`/bookings/${bookingId}/payments`, { kind: 'deposit' });
  assert.ok([200, 201].includes(res.status), `create deposit session: ${res.status} ${JSON.stringify(res.body)}`);
  return res.body;
}
// The reference VNPay sees (contract 23/12/2026): the session id plus a random tail, so a reseeded database never repeats one.
const ref = (p) => new URL(p.gatewayUrl).searchParams.get('vnp_TxnRef');
const refOf = (p) => new RegExp(`^${p.id}-[0-9a-f]{12}$`);
const booking = async () => (await linh().get('/bookings/GS-1024')).body;

test('R3 deposit amount comes from the booking, and the gateway URL carries it x100 with a valid signature', async () => {
  const p = await newDeposit();
  assert.equal(p.amount, 540000);
  assert.equal(p.status, 'pending');
  const bad = await linh().post('/bookings/GS-1024/payments', { kind: 'deposit', amount: 1 });
  assert.equal(bad.status, 400, 'an amount in the body is an extra field');
  const url = new URL(p.gatewayUrl);
  const params = Object.fromEntries(url.searchParams);
  assert.equal(params.vnp_Amount, '54000000');
  assert.match(params.vnp_TxnRef, refOf(p));
  assert.equal(params.vnp_SecureHash, ph.sign(params));
});

test('R8 starting again while a session is pending returns the same session with a freshly signed link', async () => {
  const first = await newDeposit('GS-1030');
  const stale = first.gatewayUrl.replace(/vnp_CreateDate=\d{14}/, 'vnp_CreateDate=20261221010000');
  await db.query('update payments set gateway_url = $1 where id = $2', [stale, first.id]);
  const again = await linh().post('/bookings/GS-1030/payments', { kind: 'deposit' });
  assert.equal(again.status, 200, 'a pending session is reused, not duplicated');
  assert.equal(again.body.id, first.id);
  const q = Object.fromEntries(new URL(again.body.gatewayUrl).searchParams);
  const vn = (s) =>
    Date.UTC(
      +s.slice(0, 4),
      +s.slice(4, 6) - 1,
      +s.slice(6, 8),
      +s.slice(8, 10) - 7,
      +s.slice(10, 12),
      +s.slice(12, 14),
    );
  assert.ok(Math.abs(vn(q.vnp_CreateDate) - Date.now()) < 120000, `created now, not reused: ${q.vnp_CreateDate}`);
  assert.equal(vn(q.vnp_ExpireDate) - vn(q.vnp_CreateDate), 15 * 60000);
  assert.equal(
    q.vnp_TxnRef,
    ref(first),
    'the link was still payable: same reference, so the session cannot be paid twice',
  );
  assert.equal(q.vnp_SecureHash, ph.sign(q));
  assert.equal(
    (await linh().get(`/payments/${first.id}`)).body.gatewayUrl,
    again.body.gatewayUrl,
    'the fresh link is stored',
  );
});

test('R8 the same session id on a reseeded database gets a new VNPay reference, and its result is accepted', async () => {
  await helpers.resetDb();
  const old = await newDeposit();
  await helpers.resetDb();
  const p = await newDeposit();
  assert.equal(p.id, old.id, 'the session id is stable');
  assert.match(ref(p), refOf(p));
  assert.notEqual(ref(p), ref(old), 'VNPay refuses a reference that was already paid');
  const ok = await linh().post(`/payments/${p.id}/gateway-result`, ph.gatewayResult({ ...p, id: ref(p) }));
  assert.equal(ok.status, 200);
  assert.equal(ok.body.status, 'succeeded');
  await helpers.resetDb();
});

test('R8 starting again after the link expired gets a new reference for the same session', async () => {
  const first = await newDeposit('GS-1030');
  const expired = first.gatewayUrl.replace(/vnp_ExpireDate=\d{14}/, 'vnp_ExpireDate=20261221011500');
  await db.query('update payments set gateway_url = $1 where id = $2', [expired, first.id]);
  const again = await newDeposit('GS-1030');
  assert.equal(again.id, first.id);
  assert.match(ref(again), refOf(first));
  assert.notEqual(ref(again), ref(first));
});

test('R8 a correctly signed success result confirms the payment; the legacy test-result route is gone', async () => {
  const p = await newDeposit();
  const legacy = await linh().post(`/payments/${p.id}/test-result`, { outcome: 'success' });
  assert.equal(legacy.status, 404);
  const ok = await linh().post(`/payments/${p.id}/gateway-result`, ph.gatewayResult(p));
  assert.equal(ok.status, 200);
  assert.equal(ok.body.status, 'succeeded');
});

test('R8 a wrong, missing or altered-amount signature is rejected and changes nothing', async () => {
  await helpers.resetDb();
  const p = await newDeposit();
  const before = await booking();
  const wrongSig = await linh().post(
    `/payments/${p.id}/gateway-result`,
    ph.gatewayResult(p, { secret: 'not-the-secret' }),
  );
  const noSig = ph.gatewayResult(p);
  delete noSig.vnp_SecureHash;
  const missing = await linh().post(`/payments/${p.id}/gateway-result`, noSig);
  const tampered = await linh().post(`/payments/${p.id}/gateway-result`, ph.gatewayResult(p, { amount: 100 }));
  const otherRef = await linh().post(`/payments/${p.id}/gateway-result`, ph.gatewayResult({ ...p, id: 'pay-other' }));
  for (const [name, r] of Object.entries({ wrongSig, missing, tampered, otherRef })) {
    assert.equal(r.status, 400, name);
    assert.equal(r.body.error.code, 'INVALID_GATEWAY_RESULT', name);
  }
  assert.equal((await linh().get(`/payments/${p.id}`)).body.status, 'pending');
  assert.deepEqual(await booking(), before, 'booking untouched');
  const ok = await linh().post(`/payments/${p.id}/gateway-result`, ph.gatewayResult(p));
  assert.equal(ok.status, 200, 'the same session still works with a correct signature');
});

test('R8 sending the same result twice applies it once and never returns 500', async () => {
  await helpers.resetDb();
  const p = await newDeposit();
  const result = ph.gatewayResult(p);
  const first = await linh().post(`/payments/${p.id}/gateway-result`, result);
  const mid = await booking();
  const second = await linh().post(`/payments/${p.id}/gateway-result`, result);
  assert.equal(first.status, 200);
  assert.ok([200, 409].includes(second.status), `second: ${second.status}`);
  assert.deepEqual(await booking(), mid, 'no second status change');
  const jobs = await helpers.api(helpers.tokenFor('tuan')).get('/me/jobs');
  assert.equal(jobs.body.filter((j) => j.bookingId === 'GS-1024' && j.taskType === 'shoot').length, 1, 'one shoot job');
  const rem = await linh().get('/me/reminders');
  assert.equal(rem.body.filter((r) => r.bookingId === 'GS-1024').length, 1, 'one reminder');
});

test('R8 a failed or cancelled payment changes no booking, job or reminder', async () => {
  await helpers.resetDb();
  const p = await newDeposit();
  const before = await booking();
  const cancelled = await linh().post(`/payments/${p.id}/gateway-result`, ph.gatewayResult(p, { code: '24' }));
  assert.equal(cancelled.status, 200);
  assert.equal(cancelled.body.status, 'failed');
  assert.equal(cancelled.body.failureCode, 'gateway_declined');
  assert.deepEqual(await booking(), before);
  assert.equal((await linh().get('/me/reminders')).body.filter((r) => r.bookingId === 'GS-1024').length, 0);
  const retry = await newDeposit();
  assert.notEqual(retry.id, p.id, 'a new session after failure');
});
