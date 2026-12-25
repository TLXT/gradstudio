'use strict';
// Unit tests for src/modules/jobs/uploads.js (S5) on a tiny Express app. No database needed.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const express = require('express');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gs-uploads-'));
process.env.UPLOAD_DIR = dir;
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-only-value-for-upload-tests';

const uploads = require('../src/modules/jobs/uploads');
const { errorHandler } = require('../src/middleware/errorHandler');
const { PNG } = require('./pay-helpers');

let server;
let base;
before(async () => {
  const app = express();
  app.post('/up', uploads.readImage, async (req, res, next) => {
    try {
      res.status(201).json({ key: await uploads.saveImage(req.image), mime: req.image.mime });
    } catch (e) {
      next(e);
    }
  });
  app.get('/img/:key', (req, res, next) => uploads.sendStoredImage(res, req.params.key).catch(next));
  app.use(errorHandler);
  server = await new Promise((r) => {
    const s = app.listen(0, '127.0.0.1', () => r(s));
  });
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  server.closeAllConnections();
  await new Promise((r) => server.close(r));
  fs.rmSync(dir, { recursive: true, force: true });
});

const stored = () => fs.readdirSync(dir);
async function send(bytes, { filename = 'a.png', type = 'image/png', name = 'file', extra } = {}) {
  const form = new FormData();
  if (bytes !== null) form.append(name, new Blob([bytes], { type }), filename);
  if (extra) form.append(extra, 'x');
  const res = await fetch(`${base}/up`, { method: 'POST', body: form });
  return { status: res.status, body: await res.json() };
}

test('S5 a real PNG is stored under a random server-made name, whatever the client called it', async () => {
  const r = await send(PNG, { filename: '../../evil.html', type: 'text/html' });
  assert.equal(r.status, 201);
  assert.equal(r.body.mime, 'image/png');
  assert.match(r.body.key, /^[a-f0-9]{32}\.png$/);
  assert.deepEqual(stored(), [r.body.key]);
});

test('S5 a JPEG is recognised by its first bytes', async () => {
  const jpeg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(16)]);
  const r = await send(jpeg, { filename: 'x.bin', type: 'application/octet-stream' });
  assert.equal(r.status, 201);
  assert.match(r.body.key, /\.jpg$/);
});

test('S5 HTML, SVG and text claiming to be images are refused with a field error on file, and not kept', async () => {
  const before = stored().length;
  for (const content of ['<script>alert(1)</script>', '<svg xmlns="http://www.w3.org/2000/svg"/>', 'GIF89a....']) {
    const r = await send(Buffer.from(content), { filename: 'a.png', type: 'image/png' });
    assert.equal(r.status, 400, content);
    assert.ok(r.body.error.fieldErrors.file, content);
  }
  assert.equal(stored().length, before);
});

test('S5 empty, missing, oversized, extra-field and wrong-field uploads are refused', async () => {
  const before = stored().length;
  assert.equal((await send(Buffer.alloc(0))).status, 400, 'empty');
  assert.equal((await send(null)).status, 400, 'no file');
  assert.equal((await send(PNG, { name: 'photo' })).status, 400, 'wrong field name');
  assert.equal((await send(PNG, { extra: 'note' })).status, 400, 'extra field');
  const big = Buffer.concat([PNG, Buffer.alloc(uploads.MAX_BYTES)]);
  assert.equal((await send(big)).status, 400, 'over 5 MiB');
  const exact = Buffer.concat([PNG, Buffer.alloc(uploads.MAX_BYTES - PNG.length)]);
  assert.equal((await send(exact)).status, 201, 'exactly 5 MiB passes');
  assert.equal(stored().length, before + 1);
  const notMultipart = await fetch(`${base}/up`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: '{}',
  });
  assert.equal(notMultipart.status, 400);
});

test('S5 a stored file is served as an image with nosniff; a path-like key is not served', async () => {
  const { body } = await send(PNG);
  const ok = await fetch(`${base}/img/${body.key}`);
  assert.equal(ok.status, 200);
  assert.equal(ok.headers.get('content-type'), 'image/png');
  assert.equal(ok.headers.get('x-content-type-options'), 'nosniff');
  assert.deepEqual(Buffer.from(await ok.arrayBuffer()), PNG);
  for (const key of ['..%2F..%2Fpackage.json', 'a.html', 'zz.png', `${'a'.repeat(32)}.png`]) {
    assert.equal((await fetch(`${base}/img/${key}`)).status, 404, key);
  }
});

test('S5 detectImageType needs the real signature, not just a similar start', () => {
  assert.equal(uploads.detectImageType(Buffer.from([0x89, 0x50, 0x4e, 0x47])), null);
  assert.equal(uploads.detectImageType(Buffer.from([0xff, 0xd8])), null);
  assert.equal(uploads.detectImageType(Buffer.alloc(0)), null);
});
