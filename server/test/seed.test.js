'use strict';
// Written before src/seed.js and src/modules/users/ exist: these tests must fail first.
//
// Interface they pin down (Nguyen and Tan add their own module the same way):
//   src/seed.js                      seedAll() creates every module's tables, then loads its demo rows;
//                                    also runs when started as `node src/seed.js` (npm run seed)
//   src/modules/<name>/schema.sql    create table if not exists ...
//   src/modules/<name>/seed.js       exports seed(client)  (upsert, safe to run twice)
//   table users                      id, name, email (unique), password_hash (bcrypt), role, created_at
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const bcrypt = require('bcryptjs');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-only-value-for-seed-tests';

const SERVER_DIR = path.join(__dirname, '..');
const DEMO = [
  // name in examples, id, display name, role
  ['linh', 'customer-linh', 'Nguyễn Thùy Linh', 'customer'],
  ['customer2', 'customer-2', 'Khách hàng 2', 'customer'],
  ['thao', 'admin-thao', 'Thảo', 'admin'],
  ['mai', 'staff-mai', 'Mai', 'staff'],
  ['tuan', 'staff-tuan', 'Tuấn', 'staff'],
  ['staff3', 'staff-3', 'Nhân viên 3', 'staff'],
  ['superadmin', 'user-superadmin', 'Superadmin', 'superadmin'],
];

let helpers;
let db;
let seed;

before(() => {
  helpers = require('./helpers');
  db = require('../src/db');
  seed = require('../src/seed');
});

after(async () => {
  if (db) await db.close();
});

function runSeedScript(env) {
  return spawnSync(process.execPath, ['src/seed.js'], { cwd: SERVER_DIR, env, encoding: 'utf8' });
}

test('SEED resetDb() loads the 7 demo accounts with the ids, roles and e-mails of docs/api/01-auth.md', async () => {
  await helpers.resetDb(); // default: empty the database, then seed
  const { rows } = await db.query('select id, name, email, role from users order by id');
  assert.equal(rows.length, 7);
  for (const [name, id, display, role] of DEMO) {
    const row = rows.find((r) => r.id === id);
    assert.ok(row, `${id} exists`);
    assert.equal(row.name, display);
    assert.equal(row.email, `${name}@gradstudio.test`);
    assert.equal(row.role, role);
  }
});

test('SEED passwords are stored as bcrypt hashes, never as plain text', async () => {
  await helpers.resetDb();
  const { rows } = await db.query('select id, email, password_hash from users');
  for (const [name, id] of DEMO) {
    const row = rows.find((r) => r.id === id);
    assert.notEqual(row.password_hash, `${name}-demo`);
    assert.match(row.password_hash, /^\$2[aby]\$/);
    assert.equal(await bcrypt.compare(`${name}-demo`, row.password_hash), true, `${name} password matches`);
    assert.equal(
      await bcrypt.compare('not-the-demo-password', row.password_hash),
      false,
      `${name} wrong password is refused`,
    );
  }
});

test('SEED seedAll() can run twice: no duplicates, and demo rows go back to their seed values', async () => {
  await helpers.resetDb({ seed: false });
  await seed.seedAll();
  await db.query("update users set name = 'Changed', role = 'staff' where id = 'customer-linh'");
  await seed.seedAll();
  await seed.seedAll();

  const count = await db.query('select count(*)::int as n, count(distinct email)::int as emails from users');
  assert.deepEqual(count.rows[0], { n: 7, emails: 7 });
  const linh = await db.query("select name, role from users where id = 'customer-linh'");
  assert.deepEqual(linh.rows[0], { name: 'Nguyễn Thùy Linh', role: 'customer' });
});

test('SEED the schema refuses a duplicate e-mail and an unknown role', async () => {
  await helpers.resetDb();
  const insert = 'insert into users (id, name, email, password_hash, role) values ($1, $2, $3, $4, $5)';

  // allowed: a new user with a new e-mail and a known role
  await db.query(insert, ['customer-new', 'New', 'new@gradstudio.test', 'x', 'customer']);

  // blocked
  await assert.rejects(
    db.query(insert, ['customer-dup', 'Dup', 'linh@gradstudio.test', 'x', 'customer']),
    /unique|duplicate/i,
  );
  await assert.rejects(
    db.query(insert, ['customer-bad', 'Bad', 'bad@gradstudio.test', 'x', 'owner']),
    /check|violates/i,
  );
});

test('SEED npm run seed (node src/seed.js) works on an empty database and again on a seeded one; it reads APP_NOW', async () => {
  await helpers.resetDb({ seed: false });
  const env = { ...process.env, APP_NOW: '2026-10-23T14:00:00+07:00' };

  const first = runSeedScript(env);
  assert.equal(first.status, 0, first.stderr);
  const second = runSeedScript(env);
  assert.equal(second.status, 0, second.stderr);

  const { rows } = await db.query('select count(*)::int as n, min(created_at) as at from users');
  assert.equal(rows[0].n, 7);
  assert.equal(new Date(rows[0].at).toISOString(), new Date('2026-10-23T14:00:00+07:00').toISOString());

  // blocked: no DATABASE_URL -> stops with a message, exit code is not 0
  const noDb = { ...process.env };
  delete noDb.DATABASE_URL;
  const refused = runSeedScript(noDb);
  assert.notEqual(refused.status, 0);
  assert.match(refused.stderr, /DATABASE_URL/);
  assert.doesNotMatch(refused.stderr, /\n\s+at /, 'no stack trace for a missing setting');
});
