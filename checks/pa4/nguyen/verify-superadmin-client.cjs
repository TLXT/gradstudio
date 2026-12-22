'use strict';
// Post-implementation integration verification, not test-first evidence.
// Runs the existing frontend API modules against Express + isolated PostgreSQL.
// It does not render React or prove browser/accessibility behavior.
const { test, before, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const { startApp, resetDb, tokenFor } = require('../../../server/test/helpers');
const config = require('../../../server/src/config/env');
const db = require('../../../server/src/db');
let app;
let createApiClient;
let createSuperadminApi;
let ApiError;

before(async () => {
  const url = new URL(config.databaseUrl);
  assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(url.hostname));
  assert.equal(url.pathname, '/gradstudio_nguyen_test');
  ({ createApiClient, ApiError } = await import(pathToFileURL(path.resolve(__dirname, '../../../client/src/api/client.js')).href));
  ({ createSuperadminApi } = await import(pathToFileURL(path.resolve(__dirname, '../../../client/src/features/superadmin/api.js')).href));
  app = await startApp();
});
beforeEach(async () => { await resetDb(); });
after(async () => { if (app) await app.close(); await db.close(); });

function frontend(role) {
  const client = createApiClient({ fetchImpl: (url, options) => fetch(new URL(url, app.baseUrl), options) });
  client.setAuthHandlers({ getToken: () => tokenFor(role), onUnauthorized: () => {} });
  return { client, feature: createSuperadminApi(client.request) };
}

test('N7 G11 frontend API creates an Admin, refetches the list and logs the new account into real auth', async () => {
  const { client, feature } = frontend('superadmin');
  const initial = await feature.read('/api/admins');
  assert.ok(Array.isArray(initial));
  const created = await feature.createAdmin({ name: 'Admin tích hợp', email: 'integration@gradstudio.test', password: 'integration-demo' });
  assert.equal(created.role, 'admin');
  assert.equal(created.password_hash, undefined);
  const refreshed = await feature.read('/api/admins');
  assert.equal(refreshed.length, initial.length + 1);
  assert.ok(refreshed.some(item => item.id === created.id));
  const login = await client.request('/api/auth/login', {
    method: 'POST', auth: false, body: { email: 'integration@gradstudio.test', password: 'integration-demo' },
  });
  assert.equal(login.user.id, created.id);
  assert.equal(login.user.role, 'admin');
  assert.equal(typeof login.token, 'string');
  await assert.rejects(feature.createAdmin({ name: 'Duplicate', email: 'integration@gradstudio.test', password: 'integration-demo' }),
    error => error instanceof ApiError && error.status === 409 && Boolean(error.fieldErrors.email));
  assert.equal((await feature.read('/api/admins')).length, refreshed.length);
});

test('N7 G11 frontend API reads and saves settings, maps nested field errors and preserves saved state after rejection', async () => {
  const { feature } = frontend('superadmin');
  const initial = await feature.read('/api/settings');
  assert.equal(initial.timeZone, 'Asia/Ho_Chi_Minh');
  const values = { openingHours: { opensAt: '07:30', closesAt: '20:30' }, reminderOffsetHours: 36 };
  const saved = await feature.updateSettings(values);
  assert.deepEqual(saved.openingHours, values.openingHours);
  assert.equal(saved.reminderOffsetHours, 36);
  assert.deepEqual(await feature.read('/api/settings'), saved);
  await assert.rejects(feature.updateSettings({ ...values, openingHours: { opensAt: '20:30', closesAt: '07:30' } }),
    error => error instanceof ApiError && error.status === 400 && Boolean(error.fieldErrors['openingHours.closesAt']));
  assert.deepEqual(await feature.read('/api/settings'), saved);
  const ordinaryAdmin = frontend('thao').feature;
  await assert.rejects(ordinaryAdmin.read('/api/admins'), error => error instanceof ApiError && error.status === 403);
  await assert.rejects(ordinaryAdmin.updateSettings(values), error => error instanceof ApiError && error.status === 403);
});
