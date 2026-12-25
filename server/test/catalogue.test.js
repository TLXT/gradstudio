'use strict';
// Written before the catalogue module exists: these tests must fail first.
//
// Contract: docs/api/02-catalogue.md (GET /api/catalogue, public, read only).
// The "Ví dụ normal — 200" block of that file is the expected answer: the test reads it from the
// file, so the contract and the server cannot drift apart without a red test.
//
// Interface pinned down:
//   src/modules/catalogue/schema.sql + seed.js   tables and demo rows (run by seedAll)
//   src/modules/catalogue/routes.js              router with GET /catalogue, listed in src/routes.js
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const REPO = path.join(__dirname, '..', '..');

let helpers;
let db;
let app;
let expected;

function readContractExample() {
  const md = fs.readFileSync(path.join(REPO, 'docs', 'api', '02-catalogue.md'), 'utf8');
  const section = md.slice(md.indexOf('## Ví dụ normal'));
  const match = section.match(/```http\r?\nHTTP\/1\.1 200 OK[\s\S]*?\r?\n\r?\n([\s\S]*?)\r?\n```/);
  assert.ok(match, 'the 200 example must be found in docs/api/02-catalogue.md');
  return JSON.parse(match[1]);
}

before(async () => {
  helpers = require('./helpers');
  db = require('../src/db');
  expected = readContractExample();
  await helpers.resetDb();
  app = await helpers.startApp();
});

after(async () => {
  if (app) await app.close();
  if (db) await db.close();
});

const get = (p, token) => helpers.api(token).get(p);
const ids = (list) => list.map((item) => item.id);

test('CAT GET /api/catalogue is public and returns exactly the contract example', async () => {
  const res = await get('/catalogue');
  assert.equal(res.status, 200, 'a request without a token must succeed');
  assert.match(res.headers.get('content-type'), /application\/json/);
  assert.deepEqual(Object.keys(res.body).sort(), [
    'extras',
    'photos',
    'presentation',
    'reviews',
    'services',
    'shootTypes',
    'studio',
  ]);
  assert.deepEqual(res.body, expected);
});

test('CAT a wrong or expired Bearer token does not block the public catalogue', async () => {
  const bad = await get('/catalogue', 'not-a-real-token');
  assert.equal(bad.status, 200);
  const expired = await get('/catalogue', helpers.tokenFor('linh', { expiresIn: -60 }));
  assert.equal(expired.status, 200);
  const good = await get('/catalogue', helpers.tokenFor('linh'));
  assert.equal(good.status, 200);
  assert.deepEqual(good.body, expected);
});

test('CAT every reference in the answer points to a row that exists', async () => {
  const { body } = await get('/catalogue');
  assert.ok(body && body.studio, 'the catalogue must be returned before references can be checked');
  const photoIds = new Set(ids(body.photos));
  const extraIds = new Set(ids(body.extras));
  const serviceIds = new Set(ids(body.services));
  const packages = body.services.flatMap((s) => s.packages);
  const packageIds = new Set(ids(packages));

  assert.ok(photoIds.has(body.studio.heroPhotoId));
  for (const s of body.services) {
    assert.ok(s.coverPhotoId === null || photoIds.has(s.coverPhotoId), `service ${s.id} cover`);
    for (const p of s.packages) {
      assert.equal(p.serviceId, s.id, `package ${p.id} is nested in its own service`);
      assert.ok(p.coverPhotoId === null || photoIds.has(p.coverPhotoId), `package ${p.id} cover`);
      for (const e of p.includedExtraIds) assert.ok(extraIds.has(e), `package ${p.id} extra ${e}`);
    }
  }
  for (const r of body.reviews) assert.ok(r.packageId === null || packageIds.has(r.packageId));
  for (const p of body.photos) {
    assert.ok(serviceIds.has(p.serviceId), `photo ${p.id} service`);
    assert.match(p.src, /^\/shared\/[^:]*$/, 'photo src is a local path');
    assert.ok(!p.src.includes('..'));
  }
  const { slides, albums, styleFrames, heroVideo } = body.presentation;
  for (const f of styleFrames) assert.ok(photoIds.has(f.photoId));
  for (const id of heroVideo.sourcePhotoIds) assert.ok(photoIds.has(id));
  for (const sl of slides) {
    assert.ok(photoIds.has(sl.mainPhotoId) && photoIds.has(sl.companionPhotoId));
    assert.ok(packageIds.has(sl.packageId));
    assert.ok(ids(albums).includes(sl.albumId));
  }
  for (const a of albums) {
    assert.ok(photoIds.has(a.coverPhotoId));
    for (const sp of a.spreads) for (const pg of sp.pages) for (const id of pg.photoIds) assert.ok(photoIds.has(id));
  }
});

test('CAT the files the catalogue points to exist in assets/', async () => {
  const { body } = await get('/catalogue');
  assert.ok(body && body.photos, 'the catalogue must be returned before files can be checked');
  for (const p of body.photos) {
    assert.ok(fs.existsSync(path.join(REPO, 'assets', 'images', path.basename(p.src))), `image ${p.src}`);
  }
  const { heroVideo } = body.presentation;
  assert.ok(fs.existsSync(path.join(REPO, 'assets', 'videos', path.basename(heroVideo.src))), 'video');
  assert.ok(fs.existsSync(path.join(REPO, 'assets', 'videos', path.basename(heroVideo.posterSrc))), 'poster');
});

test('CAT an unknown query parameter gets 400 VALIDATION_ERROR at query.<name>, a valid request still works', async () => {
  const ok = await get('/catalogue');
  assert.equal(ok.status, 200, 'the same endpoint answers a clean request');

  const res = await get('/catalogue?q=tot-nghiep');
  assert.equal(res.status, 400);
  assert.deepEqual(res.body, {
    error: {
      code: 'VALIDATION_ERROR',
      message: 'Dữ liệu không hợp lệ.',
      fieldErrors: { 'query.q': 'Tham số q không được hỗ trợ.' },
    },
  });

  const two = await get('/catalogue?sort=name&page=2');
  assert.equal(two.status, 400);
  assert.deepEqual(Object.keys(two.body.error.fieldErrors).sort(), ['query.page', 'query.sort']);
});

test('CAT a GET with a body gets 400 at "body"', async () => {
  const ok = await get('/catalogue');
  assert.equal(ok.status, 200);
  // fetch() refuses a GET with a body, so this request is made with node:http.
  const payload = JSON.stringify({ a: 1 });
  const res = await new Promise((resolve, reject) => {
    const req = http.request(
      `${app.baseUrl}/api/catalogue`,
      {
        method: 'GET',
        headers: { 'content-type': 'application/json', 'content-length': Buffer.byteLength(payload) },
      },
      (r) => {
        let text = '';
        r.on('data', (d) => {
          text += d;
        });
        r.on('end', () => resolve({ status: r.statusCode, body: JSON.parse(text) }));
      },
    );
    req.on('error', reject);
    req.end(payload);
  });
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, 'VALIDATION_ERROR');
  assert.ok('body' in res.body.error.fieldErrors);
});

test('CAT other methods get 405 with Allow: GET, and the catalogue cannot be written', async () => {
  const ok = await get('/catalogue');
  assert.equal(ok.status, 200);
  for (const method of ['post', 'put', 'patch', 'delete']) {
    const res = await helpers.api(helpers.tokenFor('superadmin'))[method]('/catalogue', {});
    assert.equal(res.status, 405, method);
    assert.equal(res.body.error.code, 'METHOD_NOT_ALLOWED');
    assert.match(res.headers.get('allow'), /GET/);
  }
  const after405 = await get('/catalogue');
  assert.deepEqual(after405.body, expected, 'nothing changed');
});

test('CAT the seed can run twice and the answer is the same; the data is in the database', async () => {
  const { seedAll } = require('../src/seed');
  const count = async () => Number((await db.query('select count(*) as n from catalogue_photos')).rows[0].n);
  assert.equal(await count(), expected.photos.length, 'the photos are rows in catalogue_photos');
  await seedAll();
  await seedAll();
  assert.equal(await count(), expected.photos.length, 'no duplicates after two more runs');
  const res = await get('/catalogue');
  assert.deepEqual(res.body, expected);
});

test('CAT the answer comes from the database, not from a file read at request time', async () => {
  const before1 = await get('/catalogue');
  assert.equal(before1.status, 200);
  await db.query("update catalogue_studio set headline = 'Đã đổi trong DB' where id = 'gradstudio'");
  try {
    const changed = await get('/catalogue');
    assert.equal(changed.body.studio.headline, 'Đã đổi trong DB');
  } finally {
    await helpers.resetDb();
  }
  const restored = await get('/catalogue');
  assert.deepEqual(restored.body, expected);
});
