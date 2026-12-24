'use strict';
// Written before test/helpers.js and src/db.js exist: these tests must fail first.
//
// Interface they pin down (Nguyen and Tan write their tests on it):
//   test/helpers.js   startApp({ routers }?) -> { baseUrl, close }   real app on a free port
//                     api(token?).get/post/put/patch/delete(path, body?) -> { status, headers, body }
//                     tokenFor(name, { secret?, expiresIn? }?) -> JWT of a demo account
//                     resetDb({ seed = true }?)  empties the database (then seeds, once src/seed.js exists)
//   src/db.js         query(text, params), tx(async client => ...), close()
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-only-value-for-helper-tests';

let helpers;
let db;
let app;

before(async () => {
  helpers = require('./helpers');
  db = require('../src/db');

  const router = express.Router();
  router.get('/_t/ping', (req, res) => res.json({ pong: true }));
  router.all('/_t/echo', (req, res) =>
    res.json({
      method: req.method,
      authorization: req.get('authorization') || null,
      body: req.body === undefined ? null : req.body,
    }),
  );
  app = await helpers.startApp({ routers: [router] });
});

after(async () => {
  if (app) await app.close();
  if (db) await db.close();
});

test('HELPERS startApp serves the real app over HTTP, and close() stops it', async () => {
  const ok = await fetch(`${app.baseUrl}/api/_t/ping`);
  assert.equal(ok.status, 200);
  assert.deepEqual(await ok.json(), { pong: true });

  const missing = await fetch(`${app.baseUrl}/api/_t/missing`);
  assert.equal(missing.status, 404);
  assert.equal((await missing.json()).error.code, 'NOT_FOUND');

  const second = await helpers.startApp({ routers: [] });
  assert.notEqual(second.baseUrl, app.baseUrl);
  await second.close();
  await assert.rejects(fetch(`${second.baseUrl}/api/_t/ping`));
});

test('HELPERS api(token) sends the bearer token and a JSON body, and returns status, headers and body', async () => {
  const withToken = await helpers.api('abc.def.ghi').post('/_t/echo', { name: 'Linh' });
  assert.equal(withToken.status, 200);
  assert.equal(withToken.body.method, 'POST');
  assert.equal(withToken.body.authorization, 'Bearer abc.def.ghi');
  assert.deepEqual(withToken.body.body, { name: 'Linh' });
  assert.equal(typeof withToken.headers.get('content-type'), 'string');

  const noToken = await helpers.api().get('/_t/echo');
  assert.equal(noToken.status, 200);
  assert.equal(noToken.body.authorization, null);

  for (const method of ['put', 'patch', 'delete']) {
    const res = await helpers.api('t')[method]('/_t/echo', method === 'delete' ? undefined : { n: 1 });
    assert.equal(res.body.method, method.toUpperCase());
  }

  const notFound = await helpers.api().get('/_t/missing');
  assert.equal(notFound.status, 404);
  assert.equal(notFound.body.error.code, 'NOT_FOUND');
});

test('HELPERS tokenFor signs a JWT for each demo account with JWT_SECRET, and can make bad tokens', () => {
  const expected = {
    linh: ['customer-linh', 'customer'],
    customer2: ['customer-2', 'customer'],
    thao: ['admin-thao', 'admin'],
    mai: ['staff-mai', 'staff'],
    tuan: ['staff-tuan', 'staff'],
    staff3: ['staff-3', 'staff'],
    superadmin: ['user-superadmin', 'superadmin'],
  };
  for (const [name, [sub, role]] of Object.entries(expected)) {
    const payload = jwt.verify(helpers.tokenFor(name), process.env.JWT_SECRET, { algorithms: ['HS256'] });
    assert.equal(payload.sub, sub, name);
    assert.equal(payload.role, role, name);
    assert.ok(payload.exp - payload.iat <= 24 * 3600, `${name} exp within 24 hours`);
  }

  // blocked: other secret, expired token, unknown name
  const otherSecret = helpers.tokenFor('linh', { secret: 'a-different-secret' });
  assert.throws(() => jwt.verify(otherSecret, process.env.JWT_SECRET, { algorithms: ['HS256'] }), /invalid signature/);
  const expired = helpers.tokenFor('linh', { expiresIn: -60 });
  assert.throws(() => jwt.verify(expired, process.env.JWT_SECRET, { algorithms: ['HS256'] }), /expired/);
  assert.throws(() => helpers.tokenFor('nobody'), /nobody/);
});

test('HELPERS resetDb empties the database, so each test file starts from nothing', async () => {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL must point to an empty test database (see server/.env.example)');

  await helpers.resetDb({ seed: false });
  await db.query('create table helper_probe (id integer primary key, name text not null)');
  await db.query('insert into helper_probe (id, name) values ($1, $2)', [1, 'kept until reset']);
  const before = await db.query('select count(*)::int as n from helper_probe');
  assert.equal(before.rows[0].n, 1);

  await helpers.resetDb({ seed: false });
  await assert.rejects(db.query('select * from helper_probe'), /helper_probe/);
  // and it can run again on an already empty database
  await helpers.resetDb({ seed: false });
});

test('HELPERS db.query takes parameters, and db.tx commits on success and rolls back on error', async () => {
  await helpers.resetDb({ seed: false });
  await db.query('create table helper_probe (id integer primary key, name text not null)');

  // parameters are data, never SQL
  const hostile = "' OR '1'='1";
  await db.query('insert into helper_probe (id, name) values ($1, $2)', [1, hostile]);
  const found = await db.query('select name from helper_probe where name = $1', [hostile]);
  assert.equal(found.rows.length, 1);
  const none = await db.query('select name from helper_probe where name = $1', ['nothing like it']);
  assert.equal(none.rows.length, 0);

  await db.tx(async (client) => {
    await client.query('insert into helper_probe (id, name) values ($1, $2)', [2, 'committed']);
  });
  await assert.rejects(
    db.tx(async (client) => {
      await client.query('insert into helper_probe (id, name) values ($1, $2)', [3, 'rolled back']);
      throw new Error('stop here');
    }),
    /stop here/,
  );

  const names = (await db.query('select name from helper_probe order by id')).rows.map((r) => r.name);
  assert.deepEqual(names, [hostile, 'committed']);

  await helpers.resetDb({ seed: false });
});
