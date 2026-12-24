'use strict';
// PA#4: a NUL character in body, query or path is a bad request (400), never a 500.
// docs/api/README.md, "## Changes" 23/12/2026.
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

function refused(res, field) {
  assert.equal(res.status, 400, `${field}: ${JSON.stringify(res.body)}`);
  assert.equal(res.body.error.code, 'VALIDATION_ERROR');
  assert.ok(res.body.error.fieldErrors[field], `message on field "${field}"`);
}

test('VALIDATE a NUL character in body, query or path is 400 on that field, never 500', async () => {
  const linh = api(tokenFor('linh'));
  const url = '/conversations/conv-linh-create-pa4/messages';
  assert.equal((await linh.post(url, { text: 'hi' })).status, 201); // control: the same request works

  refused(await linh.post(url, { text: 'a\u0000b' }), 'text');
  refused(await linh.post('/conversations', { message: { type: 'text', text: 'a\u0000' } }), 'message.text');
  refused(
    await api(tokenFor('thao')).post('/bookings', { conversationId: 'a\u0000', proposalId: 'x' }),
    'conversationId',
  );
  refused(await linh.get('/bookings?status=%00'), 'path');
  refused(await linh.get('/bookings/%00'), 'path');
});
