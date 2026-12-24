'use strict';
// PA#4: `npm run seed` must give the same state on an empty and on a used database.
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const { resetDb } = require('./helpers');
const db = require('../src/db');
const { seedAll } = require('../src/seed');

after(async () => {
  await db.close();
});

test('SEED seeding a used database removes rows added after the first seed', async () => {
  await resetDb();
  await db.query(`insert into users (id, name, email, password_hash, role)
    values ('admin-extra', 'Extra', 'extra@gradstudio.test', 'x', 'admin')`);
  await db.query(`insert into payments (id, booking_id, kind, amount, status, gateway_url)
    values ('pay-extra', 'GS-1024', 'deposit', 540000, 'succeeded', 'test')`);

  await seedAll();

  const users = await db.query('select count(*)::int as n from users');
  const extra = await db.query("select count(*)::int as n from payments where id = 'pay-extra'");
  assert.equal(users.rows[0].n, 7);
  assert.equal(extra.rows[0].n, 0);
});
