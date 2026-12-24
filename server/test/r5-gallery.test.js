'use strict';
// Red first (#35, R5). Contract: docs/api/09-gallery.md. GS-1033 (Linh) has 31 previews; quota is 30.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');

let helpers;
let db;
let app;
const as = (n) => helpers.api(helpers.tokenFor(n));
before(async () => {
  helpers = require('./helpers');
  db = require('../src/db');
  await helpers.resetDb();
  app = await helpers.startApp();
});
after(async () => {
  if (app) await app.close();
  if (db) await db.close();
});

test('R5 the customer reads the gallery and saves a selection of at most 30 of the booking previews', async () => {
  const g = await as('linh').get('/bookings/GS-1033/gallery');
  assert.equal(g.status, 200);
  assert.equal(g.body.photos.length, 31);
  assert.equal(g.body.selectionLimit, 30);
  const ids = g.body.photos.map((p) => p.id);
  const ok = await as('linh').put('/bookings/GS-1033/gallery/selection', { photoIds: ids.slice(0, 30) });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.selectedPhotoIds.length, 30);
  const over = await as('linh').put('/bookings/GS-1033/gallery/selection', { photoIds: ids });
  assert.equal(over.status, 400);
  assert.ok(over.body.error.fieldErrors.photoIds);
  assert.equal(
    (await as('linh').get('/bookings/GS-1033/gallery')).body.selectedPhotoIds.length,
    30,
    'unchanged by the rejected PUT',
  );
});

test('R5 ids that are not previews of this booking, or duplicated, are rejected', async () => {
  const g = await as('linh').get('/bookings/GS-1033/gallery');
  assert.equal(g.status, 200, 'control: the gallery opens');
  const ids = g.body.photos.map((p) => p.id);
  const foreign = await as('linh').put('/bookings/GS-1033/gallery/selection', {
    photoIds: [ids[0], 'preview-GS-1024-1'],
  });
  assert.equal(foreign.status, 400);
  const dup = await as('linh').put('/bookings/GS-1033/gallery/selection', { photoIds: [ids[0], ids[0]] });
  assert.equal(dup.status, 400);
  const fine = await as('linh').put('/bookings/GS-1033/gallery/selection', { photoIds: [ids[0]] });
  assert.equal(fine.status, 200, 'control: a valid selection passes');
});

test('R5 only the customer of the booking can select or receive', async () => {
  const sel = await as('customer2').put('/bookings/GS-1033/gallery/selection', { photoIds: [] });
  assert.equal(sel.status, 404);
  const rec = await as('customer2').post('/bookings/GS-1032/receive');
  assert.equal(rec.status, 404);
  const own = await as('linh').put('/bookings/GS-1033/gallery/selection', { photoIds: [] });
  assert.equal(own.status, 200, 'control: the owner can');
});
