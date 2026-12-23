'use strict';
// The guard of helpers.resetDb, which drops every table. The marking machine runs `npm test` against
// its own empty database: PostgreSQL in another container, under a name we do not choose.
const { test } = require('node:test');
const assert = require('node:assert/strict');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-only-value-for-db-guard-tests';

const { assertDisposableDb, mayEmptyDb } = require('./helpers');

const url = (host, name) => `postgres://USER:PASSWORD@${host}/${name}`;
const OWN = url('localhost:5432', 'gradstudio_test');
const HANDED_OVER = url('db:5432', 'gradstudio');

test('DBGUARD a database on any host and under any name passes the address check', () => {
  assert.doesNotThrow(() => assertDisposableDb(OWN));
  assert.doesNotThrow(() => assertDisposableDb(HANDED_OVER));
});

test('DBGUARD cloud databases, ?host= and unreadable values are refused', () => {
  assert.doesNotThrow(() => assertDisposableDb(HANDED_OVER)); // control: this one passes
  for (const bad of [
    url('db.abcdefgh.supabase.co:5432', 'postgres'),
    url('aws-0-ap-southeast-1.pooler.supabase.com:6543', 'gradstudio_test'),
    url('ep-x.ap-southeast-1.aws.neon.tech', 'gradstudio_test'),
    url('x.abc.ap-southeast-1.rds.amazonaws.com', 'gradstudio_test'),
    `${OWN}?host=db.abcdefgh.supabase.co`,
    'not a url',
    '',
  ]) {
    assert.throws(() => assertDisposableDb(bad), /Tests delete all data/, bad);
  }
});

test('DBGUARD our local _test database may always be emptied', () => {
  assert.equal(mayEmptyDb(OWN, { hasTables: true, marked: false }), true);
});

test('DBGUARD any other database only when it has no tables, or the tests marked it when it was empty', () => {
  assert.equal(mayEmptyDb(HANDED_OVER, { hasTables: false, marked: false }), true);
  assert.equal(mayEmptyDb(HANDED_OVER, { hasTables: true, marked: true }), true);
  assert.equal(mayEmptyDb(HANDED_OVER, { hasTables: true, marked: false }), false);
  assert.equal(mayEmptyDb(url('localhost:5432', 'gradstudio'), { hasTables: true, marked: false }), false);
});
