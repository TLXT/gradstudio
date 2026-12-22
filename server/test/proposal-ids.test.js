'use strict';
// PA#4 contract (docs/api/03-chat.md): proposals get readable ids in order, so examples can name them.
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

test('CONTRACT proposals on a fresh seed are proposal-01 then proposal-02', async () => {
  const at = (time) => `2026-10-24T${time}:00+07:00`;
  const schedule = {
    makeup: { staffId: 'staff-mai', startsAt: at('13:00'), endsAt: at('14:00') },
    shoot: { staffId: 'staff-tuan', roomId: 'room-b', startsAt: at('14:00'), endsAt: at('16:00') },
  };
  const send = () => api(tokenFor('thao')).post('/conversations/conv-linh-create-pa4/proposals', { schedule });
  const first = await send();
  const second = await send();
  assert.equal(first.status, 201);
  assert.equal(second.status, 201);
  assert.deepEqual([first.body.id, second.body.id], ['proposal-01', 'proposal-02']);
});
