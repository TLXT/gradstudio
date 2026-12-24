'use strict';
// PA#4 contract (docs/api/11-settings.md): every wrong field gets its message in one answer.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { startApp, api, tokenFor, resetDb } = require('./helpers');
const db = require('../src/db');

let app;

before(async () => {
  await resetDb();
  app = await startApp();
});
after(async () => {
  if (app) await app.close();
  await db.close();
});

test('CONTRACT settings report the closing time and the reminder offset together', async () => {
  const res = await api(tokenFor('superadmin')).put('/settings', {
    openingHours: { opensAt: '08:00', closesAt: '07:00' },
    reminderOffsetHours: 0,
  });
  assert.equal(res.status, 400);
  assert.deepEqual(Object.keys(res.body.error.fieldErrors).sort(), ['openingHours.closesAt', 'reminderOffsetHours']);
});
