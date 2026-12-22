'use strict';
// Post-implementation verification of independent R2/R3 edge cases.
const { test, before, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { startApp, resetDb, api, tokenFor } = require('../../../server/test/helpers');
const config = require('../../../server/src/config/env');
const db = require('../../../server/src/db');
let app;
const admin = () => api(tokenFor('thao'));
const customer = () => api(tokenFor('linh'));
const conversationId = 'conv-linh-create-pa4';
const base = `/conversations/${conversationId}/proposals`;
const schedule = { makeup: null, shoot: { staffId: 'staff-tuan', roomId: 'room-b', startsAt: '2026-10-30T14:00:00+07:00', endsAt: '2026-10-30T16:00:00+07:00' } };
function status(r, expected = 200) { assert.equal(r.status, expected, JSON.stringify(r.body)); return r.body; }
async function proposal() { return status(await admin().post(base, { schedule }), 201); }
const accept = async id => status(await customer().post(`${base}/${id}/decision`, { decision: 'accept' }));
const create = id => admin().post('/bookings', { conversationId, proposalId: id });
before(async () => {
  const url = new URL(config.databaseUrl);
  assert.equal(url.hostname, '127.0.0.1'); assert.equal(url.pathname, '/gradstudio_nguyen_test');
  app = await startApp();
});
beforeEach(async () => {
  await resetDb();
  const dir = path.join(__dirname, 'fixtures/vinh-catalogue');
  await db.tx(async client => { await client.query(fs.readFileSync(path.join(dir, 'schema.sql'), 'utf8')); await require(path.join(dir, 'seed.js')).seed(client); });
});
after(async () => { if (app) await app.close(); await db.close(); });

test('R2 an accepted proposal becomes unusable for create after replacement, while the newly accepted proposal succeeds', async () => {
  const old = await proposal(); await accept(old.id);
  const next = await proposal();
  status(await create(old.id), 409);
  status(await create(next.id), 409);
  await accept(next.id);
  const booking = status(await create(next.id), 201);
  assert.equal(booking.proposalId, next.id);
  status(await create(next.id), 409);
  assert.equal((await db.query('select count(*)::int as n from bookings where conversation_id=$1', [conversationId])).rows[0].n, 1);
});

test('R3 incomplete or non-fixed quotes cannot create a booking; a valid catalogue quote succeeds with server totals', async () => {
  const value = await proposal(); await accept(value.id);
  for (const [price, unit, starting, quota] of [[0,'booking',false,30],[1800000,'person',false,30],[1800000,'booking',true,30],[1800000,'booking',false,null]]) {
    await db.query('update catalogue_packages set price_vnd=$2,price_unit=$3,is_starting_price=$4,photo_quota=$5 where id=$1', ['graduation-premium',price,unit,starting,quota]);
    status(await create(value.id), 409);
    assert.equal((await db.query('select count(*)::int as n from bookings where conversation_id=$1', [conversationId])).rows[0].n, 0);
  }
  await db.query("update catalogue_packages set price_vnd=1800000,price_unit='booking',is_starting_price=false,photo_quota=30 where id='graduation-premium'");
  const booking = status(await create(value.id), 201);
  assert.equal(booking.payment.totalAmount, 1800000);
  assert.equal(booking.payment.depositAmount, 540000);
  assert.equal(booking.payment.balanceAmount, 1260000);
});
