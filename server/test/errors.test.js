'use strict';
// Written before the error handler and validate middleware exist: these tests must fail first.
//
// Design these tests pin down (the foundation interface other modules will use):
//   src/errors.js                 exports AppError(status, code, message, fieldErrors = {}, extra = {})
//   src/middleware/validate.js    exports validateBody / validateQuery / validateParams (schema) -> middleware
//                                 validated values are put on req.valid.body / req.valid.query / req.valid.params
//   src/app.js                    exports createApp({ routers }) -> express app; each router is mounted on /api,
//                                 followed by the one 404/405 handler and the one error handler.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const express = require('express');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-only-value-for-error-tests';

let server;
let base;

before(async () => {
  const { AppError } = require('../src/errors');
  const { validateBody, validateQuery, validateParams } = require('../src/middleware/validate');
  const { createApp } = require('../src/app');

  const router = express.Router();
  router.get(
    '/_t/items',
    validateQuery({
      limit: { type: 'integer', min: 1, max: 50 },
      sort: { type: 'string', enum: ['name', 'createdAt'] },
    }),
    (req, res) => res.json({ query: req.valid.query }),
  );

  router.post(
    '/_t/items',
    validateBody({
      name: {
        type: 'string',
        required: true,
        minLength: 1,
        maxLength: 20,
        messages: { required: 'Vui lòng nhập tên.' },
      },
      kind: { type: 'string', enum: ['a', 'b'] },
      qty: { type: 'integer', min: 1, max: 10 },
    }),
    (req, res) => res.status(201).json({ item: req.valid.body }),
  );

  router.get(
    '/_t/items/:id',
    validateParams({
      id: { type: 'string', pattern: /^item-\d+$/ },
    }),
    (req, res) => res.json({ id: req.valid.params.id }),
  );

  router.get('/_t/conflict', () => {
    throw new AppError(
      409,
      'RESOURCE_CONFLICT',
      'Trùng lịch.',
      {},
      {
        conflicts: [{ resourceType: 'room', resourceId: 'room-b' }],
      },
    );
  });
  router.get('/_t/boom', () => {
    throw new Error('secret-internal-detail');
  });
  router.get('/_t/async-boom', async () => {
    throw new Error('secret-internal-detail');
  });

  const app = createApp({ routers: [router] });
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}/api`;
});

after(() => new Promise((resolve) => (server ? server.close(resolve) : resolve())));

const json = (method, path, body, headers = {}) =>
  fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  });

function assertEnvelope(body, code) {
  assert.equal(typeof body.error, 'object');
  assert.equal(body.error.code, code);
  assert.equal(typeof body.error.message, 'string');
  assert.ok(body.error.message.length > 0);
  assert.equal(typeof body.error.fieldErrors, 'object');
  assert.ok(body.error.fieldErrors !== null && !Array.isArray(body.error.fieldErrors));
}

test('VALIDATE body: a valid request is stored shape-checked, an invalid one gets a message per field', async () => {
  const ok = await json('POST', '/_t/items', { name: 'Linh', kind: 'a', qty: 3 });
  assert.equal(ok.status, 201);
  assert.deepEqual((await ok.json()).item, { name: 'Linh', kind: 'a', qty: 3 });

  const res = await json('POST', '/_t/items', { kind: 'zzz', qty: 99 });
  assert.equal(res.status, 400);
  const body = await res.json();
  assertEnvelope(body, 'VALIDATION_ERROR');
  assert.equal(body.error.fieldErrors.name, 'Vui lòng nhập tên.');
  assert.equal(typeof body.error.fieldErrors.kind, 'string');
  assert.equal(typeof body.error.fieldErrors.qty, 'string');
});

test('VALIDATE body: wrong type, too long and empty values are refused field by field', async () => {
  const ok = await json('POST', '/_t/items', { name: 'x'.repeat(20) });
  assert.equal(ok.status, 201);

  const res = await json('POST', '/_t/items', { name: 'x'.repeat(21), qty: 'many' });
  assert.equal(res.status, 400);
  const { error } = await res.json();
  assert.equal(error.code, 'VALIDATION_ERROR');
  assert.equal(typeof error.fieldErrors.name, 'string');
  assert.equal(typeof error.fieldErrors.qty, 'string');

  const wrongType = await json('POST', '/_t/items', { name: 123 });
  assert.equal(wrongType.status, 400);
  assert.equal(typeof (await wrongType.json()).error.fieldErrors.name, 'string');
});

test('VALIDATE body: an unknown field is refused and never reaches the handler', async () => {
  const ok = await json('POST', '/_t/items', { name: 'Linh' });
  assert.equal(ok.status, 201);

  const res = await json('POST', '/_t/items', { name: 'Linh', role: 'admin' });
  assert.equal(res.status, 400);
  const { error } = await res.json();
  assert.equal(error.code, 'VALIDATION_ERROR');
  assert.equal(error.fieldErrors.role, 'Trường không được hỗ trợ.');
});

test('VALIDATE body: null, array and scalar bodies fail on the key "body"', async () => {
  for (const bad of ['null', '[]', '42', '"text"']) {
    const res = await json('POST', '/_t/items', bad);
    assert.equal(res.status, 400, `body ${bad}`);
    const { error } = await res.json();
    assert.equal(error.code, 'VALIDATION_ERROR');
    assert.equal(error.fieldErrors.body, 'Body phải là object JSON.');
  }
  const ok = await json('POST', '/_t/items', { name: 'Linh' });
  assert.equal(ok.status, 201);
});

test('VALIDATE query and params: values are checked and converted, a bad one gets 400', async () => {
  const ok = await json('GET', '/_t/items?limit=5&sort=name');
  assert.equal(ok.status, 200);
  assert.deepEqual((await ok.json()).query, { limit: 5, sort: 'name' });

  for (const q of ['limit=abc', 'limit=0', 'limit=51', 'sort=password', 'surprise=1']) {
    const res = await json('GET', `/_t/items?${q}`);
    assert.equal(res.status, 400, q);
    const { error } = await res.json();
    assert.equal(error.code, 'VALIDATION_ERROR');
    assert.ok(Object.keys(error.fieldErrors).length >= 1, q);
  }

  const goodId = await json('GET', '/_t/items/item-12');
  assert.equal(goodId.status, 200);
  assert.equal((await goodId.json()).id, 'item-12');
  const badId = await json('GET', '/_t/items/not-an-id');
  assert.equal(badId.status, 400);
  const { error } = await badId.json();
  assert.equal(error.code, 'VALIDATION_ERROR');
  assert.equal(typeof error.fieldErrors.id, 'string');
});

test('ERR broken JSON gets 400 INVALID_JSON in the one error shape', async () => {
  const ok = await json('POST', '/_t/items', { name: 'Linh' });
  assert.equal(ok.status, 201);

  const res = await json('POST', '/_t/items', '{"name": ');
  assert.equal(res.status, 400);
  const body = await res.json();
  assertEnvelope(body, 'INVALID_JSON');
  assert.deepEqual(body.error.fieldErrors, {});
});

test('ERR unknown path gets 404 NOT_FOUND, a known path still works', async () => {
  const ok = await json('GET', '/_t/items');
  assert.equal(ok.status, 200);

  const res = await json('GET', '/no-such-endpoint');
  assert.equal(res.status, 404);
  const body = await res.json();
  assertEnvelope(body, 'NOT_FOUND');
  assert.deepEqual(body.error.fieldErrors, {});
});

test('ERR a real path with an unsupported method gets 405 with an Allow header', async () => {
  const ok = await json('GET', '/_t/items');
  assert.equal(ok.status, 200);

  const res = await json('DELETE', '/_t/items');
  assert.equal(res.status, 405);
  const allow = (res.headers.get('allow') || '')
    .split(',')
    .map((s) => s.trim())
    .sort();
  assert.deepEqual(allow, ['GET', 'POST']);
  assertEnvelope(await res.json(), 'METHOD_NOT_ALLOWED');
});

test('ERR a JSON body above 64 KiB gets 413 PAYLOAD_TOO_LARGE', async () => {
  const ok = await json('POST', '/_t/items', { name: 'x'.repeat(20) });
  assert.equal(ok.status, 201);

  const res = await json('POST', '/_t/items', { name: 'x'.repeat(70 * 1024) });
  assert.equal(res.status, 413);
  assertEnvelope(await res.json(), 'PAYLOAD_TOO_LARGE');
});

test('ERR a JSON endpoint refuses another Content-Type with 415', async () => {
  const ok = await json('POST', '/_t/items', { name: 'Linh' });
  assert.equal(ok.status, 201);

  const res = await fetch(`${base}/_t/items`, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: '{"name":"Linh"}',
  });
  assert.equal(res.status, 415);
  assertEnvelope(await res.json(), 'UNSUPPORTED_MEDIA_TYPE');
});

test('ERR an AppError keeps its status, code and extra fields such as conflicts', async () => {
  const res = await json('GET', '/_t/conflict');
  assert.equal(res.status, 409);
  const body = await res.json();
  assertEnvelope(body, 'RESOURCE_CONFLICT');
  assert.equal(body.error.message, 'Trùng lịch.');
  assert.deepEqual(body.error.conflicts, [{ resourceType: 'room', resourceId: 'room-b' }]);
});

test('ERR an unexpected exception gets 500 INTERNAL_ERROR with no stack trace or internal detail', async () => {
  const ok = await json('GET', '/_t/items');
  assert.equal(ok.status, 200);

  for (const path of ['/_t/boom', '/_t/async-boom']) {
    const res = await json('GET', path);
    assert.equal(res.status, 500, path);
    const text = await res.text();
    const body = JSON.parse(text);
    assertEnvelope(body, 'INTERNAL_ERROR');
    assert.deepEqual(body.error.fieldErrors, {});
    assert.equal(body.error.message, 'Không thể xử lý yêu cầu. Vui lòng thử lại.');
    assert.ok(!text.includes('secret-internal-detail'), 'internal message leaked');
    assert.ok(!/\bat\s+\S+\s*\(|\.js:\d+/.test(text), 'stack trace leaked');
  }
});

test('ERR API responses are not cacheable (Cache-Control: no-store), errors included', async () => {
  const ok = await json('GET', '/_t/items');
  assert.equal(ok.status, 200);
  assert.equal(ok.headers.get('cache-control'), 'no-store');
  const bad = await json('GET', '/no-such-endpoint');
  assert.equal(bad.status, 404);
  assert.equal(bad.headers.get('cache-control'), 'no-store');
});

// Deliberate edit with no reason, to show that CI turns red (#75). This branch is not merged.
