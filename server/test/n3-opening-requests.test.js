'use strict';
// Consumer tests before extending the existing POST conversations handler.
// Controls prove the HTTP endpoint and real owner catalogue tables work first.
const { test, before, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { startApp, resetDb, api, tokenFor } = require('./helpers');
const config = require('../src/config/env');
const db = require('../src/db');
const catalogue = path.resolve(__dirname, '../../checks/pa4/nguyen/fixtures/vinh-catalogue');
const customer = () => api(tokenFor('linh'));
const admin = () => api(tokenFor('thao'));
const request = () => ({ shootTypeId: 'graduation-individual', preferredDate: '2026-10-24',
  preferredTime: '09:00', extraIds: ['makeup', 'extra-costume'] });
const form = () => ({ packageId: 'graduation-premium', message: { type: 'booking_request', request: request() } });
let app;
function status(response, expected = 200) {
  assert.equal(response.status, expected, `Expected HTTP ${expected}, got ${response.status}; inspect the real endpoint and catalogue controls before claiming business RED.`);
  return response.body;
}
const count = async () => Number((await db.query('select count(*) as n from conversations')).rows[0].n);
before(async () => {
  const url = new URL(config.databaseUrl);
  assert.equal(url.hostname, '127.0.0.1');
  assert.equal(url.pathname, '/gradstudio_nguyen_test');
  app = await startApp();
});
beforeEach(async () => {
  await resetDb();
  await db.tx(async client => {
    await client.query(fs.readFileSync(path.join(catalogue, 'schema.sql'), 'utf8'));
    await require(path.join(catalogue, 'seed.js')).seed(client);
  });
  assert.equal((await db.query('select price_vnd from catalogue_packages where id=$1', ['graduation-premium'])).rows[0].price_vnd, 1800000);
  status(await customer().post('/conversations', { message: { type: 'text', text: 'Endpoint control.' } }), 201);
});
after(async () => { if (app) await app.close(); await db.close(); });

test('G3 selected-package text conversation binds a real package and rejects an unknown ID without partial writes', async () => {
  const opened = status(await customer().post('/conversations', {
    packageId: 'graduation-premium', message: { type: 'text', text: '  Tư vấn gói Premium.  ' },
  }), 201);
  assert.equal(opened.packageId, 'graduation-premium');
  assert.equal(opened.status, 'unanswered');
  assert.equal(opened.activeProposal, null);
  assert.equal(opened.bookingId, null);
  assert.equal(opened.messages[0].text, 'Tư vấn gói Premium.');
  const before = await count();
  const bad = await customer().post('/conversations', {
    packageId: 'missing-package', message: { type: 'text', text: 'Gói không tồn tại.' },
  });
  status(bad, 400);
  assert.ok(bad.body.error.fieldErrors.packageId);
  assert.equal(await count(), before);
});

test('G3 booking request persists catalogue IDs and fixed date/time for both roles and across restart', async () => {
  const opened = status(await customer().post('/conversations', form()), 201);
  assert.equal(opened.messages[0].type, 'booking_request');
  assert.deepEqual(opened.messages[0].request, request());
  assert.equal(opened.messages[0].sender.role, 'customer');
  assert.equal(opened.status, 'unanswered');
  const adminRead = status(await admin().get(`/conversations/${opened.id}`));
  assert.deepEqual(adminRead.messages, opened.messages);
  await app.close(); app = await startApp();
  assert.deepEqual(status(await customer().get(`/conversations/${opened.id}`)).messages, opened.messages);
  const withoutPackage = form();
  delete withoutPackage.packageId;
  withoutPackage.message.request.extraIds = [];
  const emptyExtras = status(await customer().post('/conversations', withoutPackage), 201);
  assert.equal(emptyExtras.packageId, null);
  assert.deepEqual(emptyExtras.messages[0].request.extraIds, []);
});

test('G3 invalid date/time, catalogue IDs, duplicate extras and nested unknown fields leave conversation count unchanged', async () => {
  status(await customer().post('/conversations', form()), 201);
  const before = await count();
  for (const [change, field] of [
    [{ preferredDate: '2026-02-30' }, 'preferredDate'],
    [{ preferredTime: '24:00' }, 'preferredTime'],
    [{ shootTypeId: 'missing-type' }, 'shootTypeId'],
    [{ extraIds: ['makeup', 'makeup'] }, 'extraIds'],
    [{ extraIds: ['missing-extra'] }, 'extraIds'],
    [{ extraIds: [1] }, 'extraIds'],
    [{ extraIds: null }, 'extraIds'],
    [{ customerId: 'customer-2' }, 'customerId'],
  ]) {
    const body = form();
    Object.assign(body.message.request, change);
    const bad = await customer().post('/conversations', body);
    status(bad, 400);
    assert.ok(bad.body.error.fieldErrors[`message.request.${field}`]);
    assert.equal(await count(), before);
  }
});

test('G3 missing owner catalogue keeps plain-text chat usable but rejects package/form requests without saving them', async () => {
  // Fault injection in the disposable DB only, never a seed/source change.
  await db.query('drop table catalogue_packages cascade');
  status(await customer().post('/conversations', { message: { type: 'text', text: 'Chat chưa chọn gói.' } }), 201);
  const before = await count();
  const blocked = await customer().post('/conversations', form());
  status(blocked, 503);
  assert.equal(blocked.body.error.code, 'CATALOGUE_UNAVAILABLE');
  assert.equal(await count(), before);
});
