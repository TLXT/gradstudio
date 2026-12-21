'use strict';
// Supplemental verification written after N2 implementation. This is NOT
// test-first/RED evidence and does not replace Tan's payment R4/R6 tests.
const { test, before, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');
const { startApp, resetDb, api, tokenFor } = require('../../../server/test/helpers');
const db = require('../../../server/src/db');
const { seedAll } = require('../../../server/src/seed');
const { checkClash, applyBookingTransition, getReminderOffsetHours } = require('../../../server/src/modules/bookings/service');

let app;
before(async () => { app = await startApp(); });
beforeEach(async () => {
  await resetDb();
  const response = await api(tokenFor('thao')).get('/schedule/resources?date=2026-10-24');
  assert.equal(response.status, 200, 'Real schedule endpoint must be available');
});
after(async () => { if (app) await app.close(); await db.close(); });

test('N2 verification: helper checks read persisted schedules without writing and read settings in the same transaction', async () => {
  const beforeRows = (await db.query('select * from bookings order by id')).rows;
  await db.tx(async client => {
    assert.deepEqual(await checkClash(client, { bookingId: 'GS-1024' }), []);
    const conflict = await checkClash(client, { bookingId: 'GS-1030' });
    assert.ok(conflict.some(item => item.resourceId === 'staff-mai'));
    await assert.rejects(checkClash(client, { bookingId: 'unknown' }), error => error.status === 404);
    assert.equal(await getReminderOffsetHours(client), 24);
    await client.query('update studio_settings set reminder_offset_hours=$1 where id=$2', [48, 'studio']);
    assert.equal(await getReminderOffsetHours(client), 48);
  });
  assert.deepEqual((await db.query('select * from bookings order by id')).rows, beforeRows);
});

test('N2 verification: transition gate rechecks clash, excludes its own held slots, rejects skipped steps and gates delivery', async () => {
  await assert.rejects(db.tx(client => applyBookingTransition('GS-1030', 'booked', client)),
    error => error.status === 409 && error.code === 'RESOURCE_CONFLICT');
  const booked = await db.tx(client => applyBookingTransition('GS-1024', 'booked', client));
  assert.equal(booked.status, 'booked');
  assert.deepEqual(await db.tx(client => checkClash(client, { bookingId: 'GS-1024' })), []);
  assert.ok((await db.tx(client => checkClash(client, { bookingId: 'GS-1024', excludeBookingId: null }))).length > 0);
  await assert.rejects(db.tx(client => applyBookingTransition('GS-1024', 'completed', client)),
    error => error.status === 409 && error.code === 'DELIVERY_NOT_READY');
  const delivered = await db.tx(client => applyBookingTransition('GS-1032', 'completed', client));
  assert.equal(delivered.status, 'completed');
  await assert.rejects(db.tx(client => applyBookingTransition('GS-1032', 'cancelled', client)),
    error => error.status === 409 && error.code === 'CONFLICT');
  const cancelled = await db.tx(client => applyBookingTransition('GS-1024', 'cancelled', client));
  assert.equal(cancelled.status, 'cancelled');
  await assert.rejects(db.tx(client => applyBookingTransition('GS-1024', 'booked', client)),
    error => error.status === 409 && error.code === 'CONFLICT');
});

test('N2 verification: concurrent claims on distinct bookings serialize and only one keeps the resource', async () => {
  // Fixture preparation only, NOT a successful-payment simulation.
  await db.query(`update bookings set makeup_starts_at=$1, makeup_ends_at=$2,
    shoot_starts_at=$2, shoot_ends_at=$3 where id=$4`,
  ['2026-10-24T13:00:00+07:00', '2026-10-24T14:00:00+07:00', '2026-10-24T16:00:00+07:00', 'GS-1030']);
  const results = await Promise.allSettled(['GS-1024', 'GS-1030']
    .map(id => db.tx(client => applyBookingTransition(id, 'booked', client))));
  assert.equal(results.filter(item => item.status === 'fulfilled').length, 1);
  const failure = results.find(item => item.status === 'rejected').reason;
  assert.equal(failure.status, 409);
  assert.equal(failure.code, 'RESOURCE_CONFLICT');
  const { rows } = await db.query('select status from bookings where id=any($1::text[])', [['GS-1024', 'GS-1030']]);
  assert.deepEqual(rows.map(row => row.status).sort(), ['booked', 'pending_deposit']);
});

test('N2 verification: caller rollback undoes a transition; seed reruns restore the same booking/resource data', async () => {
  const beforeRows = (await db.query('select * from bookings order by id')).rows;
  await assert.rejects(db.tx(async client => {
    await applyBookingTransition('GS-1024', 'booked', client);
    throw new Error('test downstream failure');
  }), /test downstream failure/);
  assert.deepEqual((await db.query('select * from bookings order by id')).rows, beforeRows);
  await seedAll();
  await seedAll();
  assert.deepEqual((await db.query('select * from bookings order by id')).rows, beforeRows);
  const resources = await db.query('select count(*)::int as count from studio_resources');
  assert.equal(resources.rows[0].count, 3);
});

test('N2 verification: new tables deny direct Data API roles without explicit RLS policies', async () => {
  const tables = ['conversations', 'messages', 'proposals', 'studio_resources', 'resource_busy', 'bookings', 'studio_settings'];
  const flags = await db.query('select relname, relrowsecurity from pg_class where relnamespace=$1::regnamespace and relname=any($2::text[])',
    ['public', tables]);
  assert.equal(flags.rows.length, tables.length);
  assert.ok(flags.rows.every(row => row.relrowsecurity));
  await db.tx(async client => {
    // A local non-owner role models Data API access; no Supabase credentials or
    // remote database is used. Roll back role creation and grants afterwards.
    await client.query('savepoint before_role');
    await client.query('create role n2_data_api_check nologin');
    await client.query('grant usage on schema public to n2_data_api_check');
    await client.query('grant select on bookings, conversations to n2_data_api_check');
    await client.query('set local role n2_data_api_check');
    assert.equal((await client.query('select count(*)::int as count from bookings')).rows[0].count, 0);
    assert.equal((await client.query('select count(*)::int as count from conversations')).rows[0].count, 0);
    await client.query('reset role');
    await client.query('rollback to savepoint before_role');
  });
});
