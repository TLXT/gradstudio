'use strict';
// Contract-first N5 consumer tests. No substitute routes, Supabase reset or
// mock reminders. A missing route is infrastructure RED, not business RED.
const { test, before, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');
const { startApp, resetDb, api, tokenFor } = require('./helpers');
const config = require('../src/config/env');
const db = require('../src/db');
const { getReminderOffsetHours } = require('../src/modules/bookings/service');
let app;
const superadmin = () => api(tokenFor('superadmin'));
const account = () => ({ name: ' Admin mới ', email: ' NEW-ADMIN@gradstudio.test ', password: 'password-demo-123' });
const settings = () => ({ openingHours: { opensAt: '08:00', closesAt: '20:00' }, reminderOffsetHours: 48 });
function status(response, expected = 200) {
  assert.equal(response.status, expected, `HTTP prerequisite: expected ${expected}, got ${response.status}; 404 is infrastructure RED.`);
}
function field(response, name) {
  status(response, 400);
  assert.equal(response.body.error.code, 'VALIDATION_ERROR');
  assert.equal(typeof response.body.error.fieldErrors[name], 'string');
}
before(async () => {
  const url = new URL(config.databaseUrl);
  assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(url.hostname));
  assert.equal(url.pathname, '/gradstudio_nguyen_test', 'Use the isolated runner; never reset Supabase');
  app = await startApp();
});
beforeEach(async () => { if (app) await resetDb(); });
after(async () => { if (app) await app.close(); await db.close(); });

test('S4 G11 Superadmin creates an Admin in the shared user store and the new account can log in', async () => {
  const list = await superadmin().get('/admins'); status(list);
  assert.ok(list.body.some(row => row.id === 'admin-thao'));
  assert.ok(list.body.every(row => row.role === 'admin'));
  const created = await superadmin().post('/admins', account()); status(created, 201);
  assert.deepEqual(Object.keys(created.body).sort(), ['email', 'id', 'name', 'role']);
  assert.equal(created.body.name, 'Admin mới');
  assert.equal(created.body.email, 'new-admin@gradstudio.test');
  assert.equal(created.body.role, 'admin');
  const stored = (await db.query('select password_hash from users where id=$1', [created.body.id])).rows[0];
  assert.notEqual(stored.password_hash, account().password);
  const logged = await api().post('/auth/login', { email: created.body.email, password: account().password });
  status(logged);
  const me = await api(logged.body.token).get('/auth/me'); status(me);
  assert.equal(me.body.user.id, created.body.id);
  assert.equal(me.body.user.role, 'admin');
  await app.close(); app = await startApp();
  const reloaded = await superadmin().get('/admins'); status(reloaded);
  assert.ok(reloaded.body.some(row => row.id === created.body.id));
});

test('S4 G11 validates account fields and refuses role injection without creating a partial account', async () => {
  status(await superadmin().post('/admins', account()), 201);
  const count = (await db.query('select count(*)::int as n from users')).rows[0].n;
  for (const [patch, name] of [[{ name: '' }, 'name'], [{ name: 'a'.repeat(101) }, 'name'],
    [{ email: 'bad-email' }, 'email'], [{ password: 'short' }, 'password'],
    [{ password: ' '.repeat(9) }, 'password'], [{ password: 'x'.repeat(129) }, 'password'],
    [{ role: 'superadmin' }, 'role']]) {
    field(await superadmin().post('/admins', { ...account(), email: 'invalid-case@gradstudio.test', ...patch }), name);
  }
  assert.equal((await db.query('select count(*)::int as n from users')).rows[0].n, count);
});

test('S4 G11 duplicate normalized emails and concurrent creates yield one account and a field conflict', async () => {
  status(await superadmin().post('/admins', account()), 201);
  const duplicate = await superadmin().post('/admins', { ...account(), email: 'New-Admin@gradstudio.test' });
  status(duplicate, 409);
  assert.equal(typeof duplicate.body.error.fieldErrors.email, 'string');
  const collision = await Promise.all([1, 2].map(() => superadmin().post('/admins', {
    ...account(), email: 'race-admin@gradstudio.test',
  })));
  assert.deepEqual(collision.map(row => row.status).sort(), [201, 409]);
  const rows = await db.query('select count(*)::int as n from users where email=$1', ['race-admin@gradstudio.test']);
  assert.equal(rows.rows[0].n, 1);
  const existing = await superadmin().post('/admins', { ...account(), email: ' LINH@gradstudio.test ' });
  status(existing, 409);
});

test('G11 settings persist atomically, survive restart and supply the shared offset helper', async () => {
  const initial = await superadmin().get('/settings'); status(initial);
  assert.deepEqual(initial.body, { openingHours: { opensAt: '08:00', closesAt: '19:00' }, reminderOffsetHours: 24, timeZone: 'Asia/Ho_Chi_Minh' });
  const saved = await superadmin().put('/settings', settings()); status(saved);
  assert.deepEqual(saved.body, { ...settings(), timeZone: 'Asia/Ho_Chi_Minh' });
  assert.equal(await db.tx(client => getReminderOffsetHours(client)), 48);
  await app.close(); app = await startApp();
  const read = await superadmin().get('/settings'); status(read);
  assert.deepEqual(read.body, saved.body);
  // Actual reminder rows belong to Tan; this test does not fabricate that integration.
});

test('G11 invalid settings and unknown fields leave both groups unchanged', async () => {
  const control = await superadmin().put('/settings', settings()); status(control);
  const invalid = [
    [{ ...settings(), reminderOffsetHours: 0 }, 'reminderOffsetHours'],
    [{ ...settings(), reminderOffsetHours: 169 }, 'reminderOffsetHours'],
    [{ ...settings(), reminderOffsetHours: 1.5 }, 'reminderOffsetHours'],
    [{ ...settings(), openingHours: { opensAt: '25:00', closesAt: '20:00' } }, 'openingHours.opensAt'],
    [{ ...settings(), openingHours: { opensAt: '20:00', closesAt: '20:00' } }, 'openingHours.closesAt'],
    [{ ...settings(), openingHours: { opensAt: '18:00', closesAt: '08:00' } }, 'openingHours.closesAt'],
    [{ ...settings(), openingHours: { opensAt: '08:00', closesAt: '19:00', extra: true } }, 'openingHours.extra'],
    [{ ...settings(), timeZone: 'UTC' }, 'timeZone'],
  ];
  for (const [body, name] of invalid) {
    field(await superadmin().put('/settings', body), name);
    const read = await superadmin().get('/settings'); status(read);
    assert.deepEqual(read.body, control.body);
  }
});

test('S4 G11 only Superadmin may list/create Admins or read/update settings', async () => {
  status(await superadmin().get('/admins'));
  status(await superadmin().get('/settings'));
  for (const [role, expected] of [[null, 401], ['thao', 403], ['linh', 403], ['mai', 403]]) {
    const caller = api(role ? tokenFor(role) : undefined);
    for (const response of [await caller.get('/admins'), await caller.post('/admins', account()),
      await caller.get('/settings'), await caller.put('/settings', settings())]) {
      status(response, expected);
      assert.equal(response.body.error.code, expected === 401 ? 'UNAUTHENTICATED' : 'FORBIDDEN');
    }
  }
  assert.equal((await db.query('select count(*)::int as n from users')).rows[0].n, 7);
  assert.equal(await db.tx(client => getReminderOffsetHours(client)), 24);
});
