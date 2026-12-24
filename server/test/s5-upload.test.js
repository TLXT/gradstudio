'use strict';
// Red first (#35, S5). Contract: docs/api/08-jobs.md "## Changes" 18/12/2026.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ph = require('./pay-helpers');

let helpers;
let db;
let app;
let config;
const as = (n) => helpers.api(helpers.tokenFor(n));
const JOB = 'job-GS-1024-shoot';
before(async () => {
  helpers = require('./helpers');
  db = require('../src/db');
  config = require('../src/config/env');
  await helpers.resetDb();
  app = await helpers.startApp();
  ph.setBaseUrl(() => app.baseUrl);
  const s = (await as('linh').post('/bookings/GS-1024/payments', { kind: 'deposit' })).body;
  await as('linh').post(`/payments/${s.id}/gateway-result`, ph.gatewayResult(s));
  await as('tuan').patch(`/jobs/${JOB}`, { status: 'in_progress' });
  await as('tuan').patch(`/jobs/${JOB}`, { status: 'completed' });
});
after(async () => {
  if (app) await app.close();
  if (db) await db.close();
});

const tuan = () => helpers.tokenFor('tuan');
const files = () => (fs.existsSync(config.uploadDir) ? fs.readdirSync(config.uploadDir, { recursive: true }) : []);

test('S5 a real PNG is accepted, stored under a server-chosen name, and served as an image', async () => {
  const before = files().length;
  const res = await ph.upload(tuan(), JOB, { filename: '../../evil name.png' });
  assert.equal(res.status, 201);
  assert.equal(files().length, before + 1);
  assert.ok(!files().some((f) => String(f).includes('evil')), 'client file name is not used');
  const file = await fetch(`${app.baseUrl}${res.body.url}`, { headers: { authorization: `Bearer ${tuan()}` } });
  assert.equal(file.status, 200);
  assert.match(file.headers.get('content-type'), /^image\/(png|jpeg)$/);
  assert.equal(file.headers.get('x-content-type-options'), 'nosniff');
});

test('S5 HTML or a script named .png with an image content type is refused and not kept', async () => {
  const before = files().length;
  const html = await ph.upload(tuan(), JOB, {
    bytes: Buffer.from('<script>alert(1)</script>'),
    filename: 'a.png',
    type: 'image/png',
  });
  assert.equal(html.status, 400);
  assert.ok(html.body.error.fieldErrors.file);
  const svg = await ph.upload(tuan(), JOB, {
    bytes: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>'),
    filename: 'a.jpg',
    type: 'image/jpeg',
  });
  assert.equal(svg.status, 400);
  assert.equal(files().length, before, 'rejected files are not kept');
});

test('S5 empty and oversized files are refused', async () => {
  const empty = await ph.upload(tuan(), JOB, { bytes: Buffer.alloc(0) });
  assert.equal(empty.status, 400);
  const big = await ph.upload(tuan(), JOB, { bytes: Buffer.concat([ph.PNG, Buffer.alloc(5 * 1024 * 1024)]) });
  assert.equal(big.status, 400);
});

test('S5 uploaded files do not live inside server/src', () => {
  const resolved = path.resolve(config.uploadDir);
  assert.ok(!resolved.startsWith(path.resolve(__dirname, '..', 'src')));
});
