'use strict';
// Contract-first consumer tests for PA4-N. No substitute router or fake DB.
// A missing endpoint is reported as an infrastructure failure, NOT valid R1 RED.
// Tests after the HTTP prerequisite use the real module's schema and seed.
const { test, before, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');
const { startApp, api, tokenFor, resetDb } = require('./helpers');
const db = require('../src/db');

let app;
let admin;

const iso = (day, time) => `2026-10-${day}T${time}:00+07:00`;
function schedule(day = '24', shoot = '14:00', end = '16:00', makeupStart = '13:00', makeupEnd = '14:00') {
  return {
    makeup:
      makeupStart === null
        ? null
        : {
            staffId: 'staff-mai',
            startsAt: iso(day, makeupStart),
            endsAt: iso(day, makeupEnd),
          },
    shoot: { staffId: 'staff-tuan', roomId: 'room-b', startsAt: iso(day, shoot), endsAt: iso(day, end) },
  };
}

function requireEndpoint(response, status = 200) {
  assert.equal(
    response.status,
    status,
    `HTTP prerequisite not met (expected ${status}, got ${response.status}); ` +
      '404/missing routes are infrastructure RED, not evidence of an R1 business-rule failure.',
  );
}

function assertFieldError(response, field) {
  assert.equal(response.status, 400, `Expected field error for ${field}`);
  assert.equal(response.body.error.code, 'VALIDATION_ERROR');
  assert.equal(typeof response.body.error.fieldErrors[field], 'string');
  assert.ok(response.body.error.fieldErrors[field].length > 0);
}

before(async () => {
  app = await startApp();
  admin = api(tokenFor('thao'));
});
beforeEach(async () => resetDb());
after(async () => {
  if (app) await app.close();
  await db.close();
});

test('R1 roster comes from persisted resources and a free check returns an empty conflict list', async () => {
  const roster = await admin.get('/schedule/resources?date=2026-10-24');
  requireEndpoint(roster);
  assert.equal(roster.body.date, '2026-10-24');
  for (const [key, id, name] of [
    ['makeupStaff', 'staff-mai', 'Mai'],
    ['photographers', 'staff-tuan', 'Tuấn'],
    ['rooms', 'room-b', 'Phòng B'],
  ]) {
    assert.ok(Array.isArray(roster.body[key]));
    const row = roster.body[key].find((item) => item.id === id);
    assert.ok(row, `${key} must include ${id}`);
    assert.equal(row.name, name);
    assert.ok(Array.isArray(row.busy));
  }
  const response = await admin.post('/schedule/check', { schedule: schedule() });
  requireEndpoint(response);
  assert.equal(response.body.available, true);
  assert.deepEqual(response.body.conflicts, []);
  assert.deepEqual(response.body.alternatives, []);
});

test('R1 Mai conflict explains 08:00–12:00 and every offered alternative passes the same HTTP checker', async () => {
  requireEndpoint(await admin.post('/schedule/check', { schedule: schedule() }));
  const requested = schedule('24', '09:00', '11:00', '08:00', '09:00');
  const response = await admin.post('/schedule/check', { schedule: requested });
  requireEndpoint(response);
  assert.equal(response.body.available, false);
  const conflict = response.body.conflicts.find((item) => item.resourceId === 'staff-mai');
  assert.ok(conflict);
  assert.equal(conflict.resourceType, 'staff');
  assert.equal(Date.parse(conflict.startsAt), Date.parse(iso('24', '08:00')));
  assert.equal(Date.parse(conflict.endsAt), Date.parse(iso('24', '12:00')));
  assert.match(conflict.reason, /Mai/);
  assert.match(conflict.reason, /08:00/);
  assert.match(conflict.reason, /12:00/);
  assert.ok(response.body.alternatives.length > 0);
  assert.ok(
    response.body.alternatives.some(
      (item) =>
        Date.parse(item.makeup.startsAt) === Date.parse(iso('24', '13:00')) &&
        Date.parse(item.shoot.startsAt) === Date.parse(iso('24', '14:00')),
    ),
  );
  for (const alternative of response.body.alternatives) {
    assert.equal(alternative.makeup.staffId, requested.makeup.staffId);
    assert.equal(alternative.shoot.staffId, requested.shoot.staffId);
    assert.equal(alternative.shoot.roomId, requested.shoot.roomId);
    for (const kind of ['makeup', 'shoot']) {
      assert.equal(
        Date.parse(alternative[kind].endsAt) - Date.parse(alternative[kind].startsAt),
        Date.parse(requested[kind].endsAt) - Date.parse(requested[kind].startsAt),
      );
    }
    const checked = await admin.post('/schedule/check', { schedule: alternative });
    requireEndpoint(checked);
    assert.equal(checked.body.available, true, 'An alternative must be checked against the real DB');
  }
});

test('R1 uses half-open intervals and compares equivalent timestamps with different offsets', async () => {
  const adjacent = schedule('24', '13:00', '15:00', '12:00', '13:00');
  const allowed = await admin.post('/schedule/check', { schedule: adjacent });
  requireEndpoint(allowed);
  assert.equal(allowed.body.available, true);
  const overlap = schedule('24', '13:00', '15:00', '11:59', '12:59');
  const blocked = await admin.post('/schedule/check', { schedule: overlap });
  requireEndpoint(blocked);
  assert.equal(blocked.body.available, false);
  const utc = structuredClone(overlap);
  for (const part of [utc.makeup, utc.shoot]) {
    part.startsAt = new Date(part.startsAt).toISOString();
    part.endsAt = new Date(part.endsAt).toISOString();
  }
  const equivalent = await admin.post('/schedule/check', { schedule: utc });
  requireEndpoint(equivalent);
  assert.equal(equivalent.body.available, false);
  assert.deepEqual(equivalent.body.conflicts, blocked.body.conflicts);
});

test('R1 rejects malformed calendar dates, offsets, reversed intervals, resources and unknown fields', async () => {
  requireEndpoint(await admin.post('/schedule/check', { schedule: schedule() }));
  const cases = [
    [
      (body) => {
        delete body.schedule.makeup;
      },
      'schedule.makeup',
    ],
    [
      (body) => {
        body.schedule.shoot.startsAt = '2026-02-30T14:00:00+07:00';
      },
      'schedule.shoot.startsAt',
    ],
    [
      (body) => {
        body.schedule.shoot.startsAt = '2026-10-24T14:00:00';
      },
      'schedule.shoot.startsAt',
    ],
    [
      (body) => {
        body.schedule.shoot.endsAt = body.schedule.shoot.startsAt;
      },
      'schedule.shoot.endsAt',
    ],
    [
      (body) => {
        body.schedule.makeup.endsAt = iso('24', '14:01');
      },
      'schedule.makeup.endsAt',
    ],
    [
      (body) => {
        body.schedule.shoot.staffId = 'staff-mai';
      },
      'schedule.shoot.staffId',
    ],
    [
      (body) => {
        body.schedule.shoot.roomId = 'room-unknown';
      },
      'schedule.shoot.roomId',
    ],
    [
      (body) => {
        body.schedule.shoot.extra = true;
      },
      'schedule.shoot.extra',
    ],
    [
      (body) => {
        body.bookingId = 'GS-1024';
      },
      'bookingId',
    ],
  ];
  for (const [mutate, field] of cases) {
    const body = { schedule: schedule() };
    mutate(body);
    assertFieldError(await admin.post('/schedule/check', body), field);
  }
  const missingDate = await admin.get('/schedule/resources');
  assertFieldError(missingDate, 'date');
  assertFieldError(await admin.get('/schedule/resources?date=2026-02-30'), 'date');
});

test('R1 pending and cancelled bookings do not hold resources, while booked blocks the persisted schedule', async () => {
  const body = { schedule: schedule() };
  const initial = await admin.post('/schedule/check', body);
  requireEndpoint(initial);
  assert.equal(initial.body.available, true);
  const seed = await db.query('select status from bookings where id = $1', ['GS-1024']);
  assert.equal(seed.rows[0]?.status, 'pending_deposit');
  // Explicit DB setup for R1 visibility only. This is NOT an R4 payment test.
  await db.query('update bookings set status = $1 where id = $2', ['booked', 'GS-1024']);
  const blocked = await admin.post('/schedule/check', body);
  requireEndpoint(blocked);
  assert.equal(blocked.body.available, false);
  for (const id of ['staff-mai', 'staff-tuan', 'room-b']) {
    assert.ok(
      blocked.body.conflicts.some((item) => item.resourceId === id),
      `Missing conflict ${id}`,
    );
  }
  const roster = await admin.get('/schedule/resources?date=2026-10-24');
  requireEndpoint(roster);
  assert.ok(roster.body.rooms.find((item) => item.id === 'room-b').busy.length > 0);
  await db.query('update bookings set status = $1 where id = $2', ['cancelled', 'GS-1024']);
  const released = await admin.post('/schedule/check', body);
  requireEndpoint(released);
  assert.equal(released.body.available, true);
});

test('R1 reads staff and room busy intervals from the database rather than hardcoding the story', async () => {
  const body = { schedule: schedule('30') };
  const free = await admin.post('/schedule/check', body);
  requireEndpoint(free);
  assert.equal(free.body.available, true);
  await db.query(
    'insert into resource_busy (id, resource_id, starts_at, ends_at, reason) values ($1, $2, $3, $4, $5)',
    ['test-room-busy', 'room-b', iso('30', '14:30'), iso('30', '15:30'), 'Phòng B có lịch kiểm thử.'],
  );
  const blocked = await admin.post('/schedule/check', body);
  requireEndpoint(blocked);
  assert.equal(blocked.body.available, false);
  assert.ok(blocked.body.conflicts.some((item) => item.resourceType === 'room' && item.resourceId === 'room-b'));
  assert.ok(!blocked.body.conflicts.some((item) => item.resourceId === 'staff-mai'));
  await db.query('delete from resource_busy where id = $1', ['test-room-busy']);
  const again = await admin.post('/schedule/check', body);
  requireEndpoint(again);
  assert.equal(again.body.available, true);
});

test('R1 opening hours from settings reject out-of-hours intervals but accept an interval ending at closing', async () => {
  requireEndpoint(await admin.post('/schedule/check', { schedule: schedule() }));
  const closing = await admin.post('/schedule/check', { schedule: schedule('30', '17:00', '19:00', null) });
  requireEndpoint(closing);
  assert.equal(closing.body.available, true);
  const late = await admin.post('/schedule/check', { schedule: schedule('30', '17:00', '19:01', null) });
  requireEndpoint(late);
  assert.equal(late.body.available, false);
  assert.ok(late.body.conflicts.some((item) => item.resourceType === 'studio' && item.resourceId === 'studio'));
  await db.query('update studio_settings set closes_at = $1 where id = $2', ['18:00', 'studio']);
  const changed = await admin.post('/schedule/check', { schedule: schedule('30', '17:00', '19:00', null) });
  requireEndpoint(changed);
  assert.equal(changed.body.available, false);
});

test('R1 read-only checks do not create bookings, change booking states or add held busy intervals', async () => {
  const body = { schedule: schedule() };
  requireEndpoint(await admin.post('/schedule/check', body));
  const beforeBookings = await db.query('select * from bookings order by id');
  const beforeBusy = await db.query('select * from resource_busy order by id');
  for (let i = 0; i < 2; i++) {
    const response = await admin.post('/schedule/check', body);
    requireEndpoint(response);
    assert.equal(response.body.available, true);
  }
  const afterBookings = await db.query('select * from bookings order by id');
  const afterBusy = await db.query('select * from resource_busy order by id');
  assert.deepEqual(afterBookings.rows, beforeBookings.rows);
  assert.deepEqual(afterBusy.rows, beforeBusy.rows);
});

test('S4 schedule routes require Admin on both list and check, with a successful Admin request as control', async () => {
  requireEndpoint(await admin.get('/schedule/resources?date=2026-10-24'));
  requireEndpoint(await admin.post('/schedule/check', { schedule: schedule() }));
  for (const [name, status] of [
    [null, 401],
    ['linh', 403],
    ['mai', 403],
    ['superadmin', 403],
  ]) {
    const caller = api(name ? tokenFor(name) : undefined);
    for (const response of [
      await caller.get('/schedule/resources?date=2026-10-24'),
      await caller.post('/schedule/check', { schedule: schedule() }),
    ]) {
      assert.equal(response.status, status);
      assert.equal(response.body.error.code, status === 401 ? 'UNAUTHENTICATED' : 'FORBIDDEN');
      assert.deepEqual(response.body.error.fieldErrors, {});
    }
  }
});

test('PA6 #73 offers same-day morning alternatives for the 28 October late conflict', async () => {
  const requested = schedule('28', '15:00', '19:00', null);
  const response = await admin.post('/schedule/check', { schedule: requested });
  requireEndpoint(response);
  assert.equal(response.body.available, false);
  assert.ok(response.body.conflicts.some((item) => item.resourceId === 'room-b'));

  const { alternatives } = response.body;
  assert.ok(
    alternatives.some((item) => item.shoot.startsAt < iso('28', '12:00')),
    'Expected a morning alternative',
  );
  assert.ok(alternatives.length <= 6);
  for (const alternative of alternatives) {
    assert.equal(alternative.makeup, null);
    assert.equal(alternative.shoot.staffId, requested.shoot.staffId);
    assert.equal(alternative.shoot.roomId, requested.shoot.roomId);
    assert.ok(alternative.shoot.startsAt.startsWith('2026-10-28T'));
    assert.equal(Date.parse(alternative.shoot.endsAt) - Date.parse(alternative.shoot.startsAt), 4 * 3600000);
    const checked = await admin.post('/schedule/check', { schedule: alternative });
    requireEndpoint(checked);
    assert.equal(checked.body.available, true);
  }
});

test('PA6 #73 places later alternatives first and fills remaining places from nearest earlier times', async () => {
  const response = await admin.post('/schedule/check', { schedule: schedule('28', '12:00', '15:00', null) });
  requireEndpoint(response);
  assert.equal(response.body.available, false);
  assert.deepEqual(
    response.body.alternatives.map((item) => item.shoot.startsAt),
    ['16:00', '11:00', '10:30', '10:00', '09:30', '09:00'].map((time) => iso('28', time)),
  );
});

test('PA6 #73 keeps suggestions on the studio date when the UTC date differs', async () => {
  const localSchedule = schedule('28', '01:30', '04:30', null);
  const utcSchedule = {
    makeup: null,
    shoot: {
      ...localSchedule.shoot,
      startsAt: '2026-10-27T18:30:00Z',
      endsAt: '2026-10-27T21:30:00Z',
    },
  };

  const utc = await admin.post('/schedule/check', { schedule: utcSchedule });
  const local = await admin.post('/schedule/check', { schedule: localSchedule });
  requireEndpoint(utc);
  requireEndpoint(local);

  assert.equal(utc.body.available, false);
  assert.ok(utc.body.conflicts.some((conflict) => conflict.resourceType === 'studio'));
  assert.ok(utc.body.alternatives.length > 0);
  for (const { shoot } of utc.body.alternatives) {
    assert.match(shoot.startsAt, /^2026-10-28T.*\+07:00$/);
  }
  assert.deepEqual(utc.body.alternatives, local.body.alternatives);
});
