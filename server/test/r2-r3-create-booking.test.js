'use strict';
// Consumer tests before proposal/create implementation. The real owner schema
// is pinned under checks, not fabricated or installed as production catalogue.
// Missing endpoints are infrastructure failures, NOT valid business RED.
const { test, before, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { startApp, resetDb, api, tokenFor, assertDisposableDb } = require('./helpers');
const db = require('../src/db');
const catalogue = path.resolve(__dirname, '../../checks/pa4/nguyen/fixtures/vinh-catalogue');
const conversationId = 'conv-linh-create-pa4';
const admin = () => api(tokenFor('thao'));
const customer = () => api(tokenFor('linh'));
let app;
const schedule = (day = '30', start = '14:00', end = '16:00', makeup = '13:00') => ({
  makeup: {
    staffId: 'staff-mai',
    startsAt: `2026-10-${day}T${makeup}:00+07:00`,
    endsAt: `2026-10-${day}T${start}:00+07:00`,
  },
  shoot: {
    staffId: 'staff-tuan',
    roomId: 'room-b',
    startsAt: `2026-10-${day}T${start}:00+07:00`,
    endsAt: `2026-10-${day}T${end}:00+07:00`,
  },
});
const proposalsPath = (id) => `/conversations/${id}/proposals`;
const decisionPath = (proposalId, id = conversationId) => `${proposalsPath(id)}/${proposalId}/decision`;
function status(response, expected = 200) {
  assert.equal(
    response.status,
    expected,
    `Expected HTTP ${expected}, got ${response.status}; a missing route/module is infrastructure RED, not business RED.`,
  );
  return response.body;
}
const countBookings = async () =>
  Number((await db.query('select count(*) as n from bookings where conversation_id=$1', [conversationId])).rows[0].n);
const create = (proposalId) => admin().post('/bookings', { conversationId, proposalId });
async function proposal() {
  return status(await admin().post(proposalsPath(conversationId), { schedule: schedule() }), 201);
}
async function accepted() {
  const value = await proposal();
  status(await customer().post(decisionPath(value.id), { decision: 'accept' }));
  return value;
}
before(async () => {
  assertDisposableDb();
  app = await startApp();
});
beforeEach(async () => {
  await resetDb();
  await db.tx(async (client) => {
    await client.query(fs.readFileSync(path.join(catalogue, 'schema.sql'), 'utf8'));
    await require(path.join(catalogue, 'seed.js')).seed(client);
  });
  status(await admin().get(`/conversations/${conversationId}`));
});
after(async () => {
  if (app) await app.close();
  await db.close();
});

test('R3 prerequisite: real Vinh catalogue schema/seed supplies the fixed Premium quote', async () => {
  const row = (await db.query('select * from catalogue_packages where id=$1', ['graduation-premium'])).rows[0];
  assert.equal(row.price_vnd, 1800000);
  assert.equal(row.photo_quota, 30);
  assert.equal(row.price_unit, 'booking');
  assert.equal(row.is_starting_price, false);
  assert.equal(await countBookings(), 0);
  // This passing prerequisite alone is NOT proof of R3 pricing implementation.
});

test('R2 creates one pending booking only after current agreement and preserves decline/stale/idempotency rules', async () => {
  const first = await proposal();
  assert.equal(first.status, 'pending');
  status(await create(first.id), 409);
  assert.equal(await countBookings(), 0);
  status(await customer().post(decisionPath(first.id), { decision: 'decline' }));
  status(await create(first.id), 409);
  const second = await proposal();
  status(await customer().post(decisionPath(first.id), { decision: 'accept' }), 409);
  status(await customer().post(decisionPath(second.id), { decision: 'accept' }));
  status(await customer().post(decisionPath(second.id), { decision: 'accept' }));
  status(await customer().post(decisionPath(second.id), { decision: 'decline' }), 409);
  const booking = status(await create(second.id), 201);
  assert.equal(booking.status, 'pending_deposit');
  assert.equal(booking.proposalId, second.id);
  assert.equal(booking.conversationId, conversationId);
  assert.equal(booking.customer.id, 'customer-linh');
  assert.deepEqual(booking.payment, {
    currency: 'VND',
    totalAmount: 1800000,
    depositAmount: 540000,
    balanceAmount: 1260000,
    depositStatus: 'pending',
    balanceStatus: 'pending',
  });
  status(await create(second.id), 409);
  status(await admin().post(proposalsPath(conversationId), { schedule: schedule() }), 409);
  assert.equal(await countBookings(), 1);
  assert.equal(status(await admin().get(`/conversations/${conversationId}`)).bookingId, booking.id);
  const own = status(await customer().get(`/bookings/${booking.id}`));
  assert.deepEqual(own.payment, booking.payment);
  assert.equal(status(await admin().post('/schedule/check', { schedule: schedule() })).available, true);
});

test('R2 Admin proposal rechecks R1 and a clash leaves active proposal and message history unchanged', async () => {
  const first = await proposal();
  const before = status(await customer().get(`/conversations/${conversationId}`));
  const clash = await admin().post(proposalsPath(conversationId), {
    schedule: schedule('24', '09:00', '11:00', '08:00'),
  });
  status(clash, 409);
  assert.ok(clash.body.error.conflicts.some((item) => item.resourceId === 'staff-mai'));
  const after = status(await customer().get(`/conversations/${conversationId}`));
  assert.equal(after.activeProposal.id, first.id);
  assert.deepEqual(after.messages, before.messages);
  assert.equal(after.messages.filter((item) => item.type === 'proposal').length, 1);
});

test('R2 concurrent booking creates serialize to one 201 and one 409 without holding a pending slot', async () => {
  const value = await accepted();
  const results = await Promise.all([create(value.id), create(value.id)]);
  assert.deepEqual(results.map((item) => item.status).sort(), [201, 409]);
  assert.equal(await countBookings(), 1);
  assert.equal(status(await admin().post('/schedule/check', { schedule: schedule() })).available, true);
});

test('R3 pricing and quota come from catalogue DB and booking snapshots survive later price changes and restart', async () => {
  const value = await accepted();
  // Deliberate in-test DB mutation catches hardcoded demo pricing. Owner seed
  // and test expectations are unchanged; this is not a replacement catalogue.
  await db.query('update catalogue_packages set price_vnd=$2,photo_quota=$3 where id=$1', [
    'graduation-premium',
    2000001,
    31,
  ]);
  const booking = status(await create(value.id), 201);
  assert.equal(booking.payment.totalAmount, 2000001);
  assert.equal(booking.payment.depositAmount, 600000);
  assert.equal(booking.payment.balanceAmount, 1400001);
  const stored = (await db.query('select photo_quota from bookings where id=$1', [booking.id])).rows[0];
  assert.equal(stored.photo_quota, 31);
  await db.query('update catalogue_packages set price_vnd=$2,photo_quota=$3 where id=$1', [
    'graduation-premium',
    1800000,
    30,
  ]);
  await app.close();
  app = await startApp();
  const reloaded = status(await admin().get(`/bookings/${booking.id}`));
  assert.deepEqual(reloaded.payment, booking.payment);
});

test('R3 create rejects injected price/customer/package fields and then accepts the unchanged valid agreement', async () => {
  const value = await accepted();
  for (const extra of [
    { totalAmount: 1 },
    { depositAmount: 1 },
    { packageId: 'package-yearbook' },
    { customerId: 'customer-2' },
  ]) {
    const response = await admin().post('/bookings', { conversationId, proposalId: value.id, ...extra });
    status(response, 400);
    assert.ok(response.body.error.fieldErrors[Object.keys(extra)[0]]);
    assert.equal(await countBookings(), 0);
  }
  status(await create(value.id), 201);
  assert.equal(await countBookings(), 1);
});

test('R2 proposal binds a valid catalogue package to an unassigned conversation and rejects unknown package atomically', async () => {
  const opened = status(
    await customer().post('/conversations', { message: { type: 'text', text: 'Tư vấn giúp tôi.' } }),
    201,
  );
  assert.equal(opened.packageId, null);
  const first = status(
    await admin().post(proposalsPath(opened.id), { packageId: 'graduation-premium', schedule: schedule() }),
    201,
  );
  const detail = status(await customer().get(`/conversations/${opened.id}`));
  assert.equal(detail.packageId, 'graduation-premium');
  assert.equal(detail.activeProposal.id, first.id);
  const other = status(
    await customer().post('/conversations', { message: { type: 'text', text: 'Yêu cầu thứ hai.' } }),
    201,
  );
  const rejected = await admin().post(proposalsPath(other.id), { packageId: 'missing-package', schedule: schedule() });
  status(rejected, 400);
  assert.ok(rejected.body.error.fieldErrors.packageId);
  const unchanged = status(await customer().get(`/conversations/${other.id}`));
  assert.equal(unchanged.packageId, null);
  assert.equal(unchanged.activeProposal, null);
  assert.equal(unchanged.messages.length, 1);
});

// #56. Contract docs/api/03-chat.md: a proposal needs a package with a fixed price per booking.
const askAbout = async (packageId) =>
  status(
    await customer().post('/conversations', { packageId, message: { type: 'text', text: 'Tư vấn giúp tôi.' } }),
    201,
  );

test('R2 a proposal for a "from" price package is refused on packageId and writes nothing', async () => {
  for (const packageId of ['package-yearbook', 'package-portrait']) {
    const opened = await askAbout(packageId);
    for (const body of [{ schedule: schedule() }, { schedule: schedule(), packageId }]) {
      const refused = await admin().post(proposalsPath(opened.id), body);
      status(refused, 400);
      assert.ok(refused.body.error.fieldErrors.packageId);
    }
    assert.deepEqual(status(await customer().get(`/conversations/${opened.id}`)), opened);
  }
  const unassigned = await askAbout(null);
  status(
    await admin().post(proposalsPath(unassigned.id), { schedule: schedule(), packageId: 'package-yearbook' }),
    400,
  );
  assert.deepEqual(status(await customer().get(`/conversations/${unassigned.id}`)), unassigned);
});

test('R2 Admin moves a conversation without a booking to a fixed-price package and reaches the booking', async () => {
  const opened = await askAbout('package-yearbook');
  const sent = status(
    await admin().post(proposalsPath(opened.id), { schedule: schedule(), packageId: 'graduation-premium' }),
    201,
  );
  assert.equal(status(await customer().get(`/conversations/${opened.id}`)).packageId, 'graduation-premium');
  status(await customer().post(decisionPath(sent.id, opened.id), { decision: 'accept' }));
  const booking = status(await admin().post('/bookings', { conversationId: opened.id, proposalId: sent.id }), 201);
  assert.equal(booking.payment.totalAmount, 1800000);
  status(
    await admin().post(proposalsPath(opened.id), { schedule: schedule('31'), packageId: 'graduation-premium' }),
    409,
  );
});

test('R2 a conversation already stuck on an accepted "from" price package can be moved to another package', async () => {
  const old = await accepted();
  await db.query("update conversations set package_id='package-yearbook' where id=$1", [conversationId]);
  await db.query("update proposals set package_id='package-yearbook' where id=$1", [old.id]);
  status(await create(old.id), 409);
  const next = status(
    await admin().post(proposalsPath(conversationId), { schedule: schedule(), packageId: 'graduation-premium' }),
    201,
  );
  assert.equal(status(await admin().get(`/conversations/${conversationId}`)).status, 'advising');
  status(await create(next.id), 409);
  status(await customer().post(decisionPath(old.id), { decision: 'accept' }), 409);
  status(await customer().post(decisionPath(next.id), { decision: 'accept' }));
  status(await create(next.id), 201);
});

test('S4 proposal and create require Admin, while another customer cannot decide the proposal', async () => {
  const value = await proposal();
  const body = { schedule: schedule() };
  status(await api().post(proposalsPath(conversationId), body), 401);
  status(await api().post('/bookings', { conversationId, proposalId: value.id }), 401);
  for (const role of ['linh', 'mai', 'superadmin']) {
    status(await api(tokenFor(role)).post(proposalsPath(conversationId), body), 403);
    status(await api(tokenFor(role)).post('/bookings', { conversationId, proposalId: value.id }), 403);
  }
  status(await api(tokenFor('customer2')).post(decisionPath(value.id), { decision: 'accept' }), 404);
  status(await customer().post(decisionPath(value.id), { decision: 'accept' }));
  status(await create(value.id), 201);
});
