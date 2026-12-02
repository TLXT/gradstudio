import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rmdir, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { after, test } from 'node:test';
import { m03Routes, planBookingWork } from '../../../mock/lib/m03-routes.mjs';

const repo = fileURLToPath(new URL('../../../', import.meta.url));
const m02Ref = 'ad1405a';
const reference = path => execFileSync('git', ['show', `${m02Ref}:${path}`], { cwd: repo });
const staging = await mkdtemp(join(tmpdir(), 'gradstudio-m02-'));
const stagedFiles = [];
after(async () => {
  for (const file of stagedFiles) await unlink(file);
  for (const folder of new Set(stagedFiles.map(dirname))) await rmdir(folder);
  await rmdir(staging);
});

// Import the unchanged M02 helpers so these tests exercise the real transitions.
for (const name of ['lib/m02-request.mjs', 'lib/booking-transitions.mjs', 'handlers/schedule.mjs', 'handlers/bookings.mjs']) {
  const source = reference(`mock/${name}`);
  const destination = join(staging, name);
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, source);
  stagedFiles.push(destination);
}

const bookingTransitions = await import(pathToFileURL(join(staging, 'lib/booking-transitions.mjs')).href);
const { bookingRoutes } = await import(pathToFileURL(join(staging, 'handlers/bookings.mjs')).href);
const seed = JSON.parse(await readFile(new URL('../../../mock/data/m03.json', import.meta.url), 'utf8'));
const m02 = Object.fromEntries(['availability', 'bookings', 'conversations', 'settings'].map(name => [
  name, JSON.parse(reference(`mock/data/${name}.json`).toString('utf8')),
]));

const linh = { id: 'customer-linh', role: 'customer' };
const otherCustomer = { id: 'customer-check', role: 'customer' };
const mai = { id: 'staff-mai', role: 'staff' };
const tuan = { id: 'staff-tuan', role: 'staff' };
const admin = { id: 'admin-thao', role: 'admin' };
const storySchedule = {
  makeup: { staffId: mai.id, startsAt: '2026-10-24T13:00:00+07:00', endsAt: '2026-10-24T14:00:00+07:00' },
  shoot: { staffId: tuan.id, roomId: 'room-b', startsAt: '2026-10-24T14:00:00+07:00', endsAt: '2026-10-24T16:00:00+07:00' },
};

function freshState() {
  return structuredClone({
    ...m02,
    bookings: [...m02.bookings, ...seed.bookings],
    jobs: seed.jobs,
    reminders: seed.reminders,
    galleries: seed.galleries,
    payments: seed.payments,
    catalogue: { packages: [{
      ...seed.bookings[0].package,
      price: seed.bookings[0].payment.totalAmount,
      photoQuota: seed.packagePhotoQuotas['graduation-premium'],
    }] },
  });
}

const routes = [...m03Routes, ...bookingRoutes].map(route => ({
  ...route,
  pattern: new RegExp('^' + route.path.replace(/\{(\w+)\}/g, '(?<$1>[^/]+)') + '$'),
}));

function call(state, user, method, path, body, transitions = bookingTransitions) {
  const route = routes.find(item => item.method === method && item.pattern.test(path));
  assert.ok(route, `Missing route ${method} ${path}`);
  return route.handle({
    state, user, params: route.pattern.exec(path).groups, body, planBookingWork, bookingTransitions: transitions,
  });
}

function expectError(run, status, code, field) {
  assert.throws(run, error => {
    assert.equal(error.status, status);
    if (code) assert.equal(error.code, code);
    if (field) assert.equal(typeof error.fieldErrors?.[field], 'string');
    return true;
  });
}

function storyBooking(state) {
  const conversation = state.conversations.find(item => item.id === 'conv-linh-01');
  const proposal = { id: 'proposal-02', status: 'accepted', schedule: storySchedule };
  conversation.activeProposalId = proposal.id;
  conversation.proposals.push(proposal);
  const created = call(state, admin, 'POST', '/api/bookings', {
    conversationId: conversation.id, proposalId: proposal.id,
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.id, 'GS-1024');
  return created.body.id;
}

function start(state, id, kind = 'deposit') {
  return call(state, linh, 'POST', `/api/bookings/${id}/payments`, { kind });
}

function result(state, session, outcome, transitions) {
  return call(state, linh, 'POST', `/api/payments/${session.id}/test-result`, { outcome }, transitions);
}

function booking(state, id) {
  return call(state, linh, 'GET', `/api/bookings/${id}`).body;
}

function gallery(state, id) {
  return call(state, linh, 'GET', `/api/bookings/${id}/gallery`).body;
}

function select(state, id, photoIds) {
  return call(state, linh, 'PUT', `/api/bookings/${id}/gallery/selection`, { photoIds }).body;
}

function job(state, id, status) {
  return call(state, tuan, 'PATCH', `/api/jobs/${id}`, { status }).body;
}

function reminders(state, user = linh) {
  return call(state, user, 'GET', '/api/me/reminders').body;
}

test('deposit failure, a fresh retry and replay preserve one set of slots, jobs and reminders', () => {
  const state = freshState();
  assert.ok(!state.bookings.some(item => item.id === 'GS-1024'));
  const id = storyBooking(state);
  const first = start(state, id);
  assert.equal(first.status, 201);
  assert.deepEqual(first.body, {
    id: 'pay-GS-1024-deposit-1', bookingId: id, kind: 'deposit', amount: 540000, currency: 'VND',
    status: 'pending', targetUrl: '/payments/test/pay-GS-1024-deposit-1',
    returnUrl: '/payments/result/pay-GS-1024-deposit-1', failureCode: null,
  });
  assert.deepEqual(start(state, id), { status: 200, body: first.body });
  const before = structuredClone({ booking: booking(state, id), jobs: state.jobs, reminders: state.reminders });
  assert.equal(result(state, first.body, 'failure').body.failureCode, 'gateway_declined');
  assert.deepEqual({ booking: booking(state, id), jobs: state.jobs, reminders: state.reminders }, before);

  const retry = start(state, id).body;
  assert.equal(retry.id, 'pay-GS-1024-deposit-2');
  const settled = result(state, retry, 'success').body;
  assert.equal(settled.status, 'succeeded');
  const booked = booking(state, id);
  assert.equal(booked.status, 'booked');
  assert.equal(booked.payment.depositStatus, 'paid');
  assert.deepEqual(state.jobs.filter(item => item.bookingId === id).map(item => item.assigneeId).sort(), [mai.id, tuan.id]);
  assert.equal(reminders(state).length, 1);
  assert.equal(reminders(state)[0].scheduledAt, '2026-10-23T06:00:00.000Z');
  assert.equal(reminders(state)[0].milestoneAt, '2026-10-24T13:00:00+07:00');
  assert.deepEqual(result(state, retry, 'success').body, settled);
  assert.deepEqual(booking(state, id), booked);
  assert.equal(state.jobs.filter(item => item.bookingId === id).length, 2);
  assert.equal(reminders(state).length, 1);
  expectError(() => result(state, retry, 'failure'), 409, 'PAYMENT_ALREADY_FINALIZED');
  const secondBooking = structuredClone(state.bookings.find(item => item.id === id));
  secondBooking.id = 'GS-competing';
  secondBooking.status = 'pending_deposit';
  secondBooking.payment.depositStatus = 'pending';
  state.bookings.push(secondBooking);
  expectError(() => result(state, start(state, secondBooking.id).body, 'success'), 409, 'RESOURCE_CONFLICT');
});

test('M02 recheck returns the unavailable resource without mutating the pending payment or work', () => {
  const state = freshState();
  const session = start(state, 'GS-1030').body;
  const before = structuredClone(state);
  assert.throws(() => result(state, session, 'success'), error => {
    assert.equal(error.status, 409);
    assert.equal(error.code, 'RESOURCE_CONFLICT');
    assert.ok(error.conflicts.some(item => item.resourceId === mai.id));
    return true;
  });
  assert.deepEqual(state, before);
  assert.equal(call(state, linh, 'GET', `/api/payments/${session.id}`).body.status, 'pending');
});

test('a missing booking workflow leaves the payment retryable', () => {
  const state = freshState();
  const session = start(state, storyBooking(state)).body;
  const before = structuredClone(state);
  expectError(() => result(state, session, 'success', {}), 503, 'BOOKING_WORK_UNAVAILABLE');
  assert.deepEqual(state, before);
  assert.equal(result(state, session, 'success').body.status, 'succeeded');
});

test('role, ownership and field checks do not leak another customer or staff member’s data', () => {
  const state = freshState();
  const id = storyBooking(state);
  const session = start(state, id).body;
  result(state, session, 'success');
  expectError(() => reminders(state, null), 401, 'UNAUTHENTICATED');
  expectError(() => reminders(state, mai), 403, 'FORBIDDEN');
  assert.deepEqual(reminders(state, otherCustomer), []);
  expectError(() => call(state, otherCustomer, 'GET', `/api/payments/${session.id}`), 404, 'NOT_FOUND');
  expectError(() => call(state, otherCustomer, 'GET', `/api/bookings/${id}/gallery`), 404, 'NOT_FOUND');
  expectError(() => call(state, mai, 'GET', `/api/jobs/job-${id}-shoot`), 404, 'NOT_FOUND');
  expectError(() => call(state, linh, 'GET', '/api/me/jobs'), 403, 'FORBIDDEN');
  expectError(() => start(state, 'GS-1031', 'other'), 400, 'VALIDATION_ERROR', 'kind');
  expectError(() => call(state, linh, 'POST', '/api/bookings/GS-1031/payments', { kind: 'balance', amount: 1 }),
    400, 'VALIDATION_ERROR', 'amount');
  assert.deepEqual(call(state, mai, 'GET', '/api/me/jobs').body.map(item => item.id), [`job-${id}-makeup`]);
});

test('staff progress gates file upload and valid multipart metadata updates the same gallery', async () => {
  const state = freshState();
  const id = storyBooking(state);
  result(state, start(state, id).body, 'success');
  const jobId = `job-${id}-shoot`;
  const uploadPath = `/api/jobs/${jobId}/previews`;
  const png = await readFile(new URL('../../../screenshots/my-appointments-360.png', import.meta.url));
  const file = { mimeType: 'image/png', size: png.length };
  assert.equal(call(state, tuan, 'GET', `/api/jobs/${jobId}`).body.previewUpload.enabled, false);
  expectError(() => job(state, jobId, 'completed'), 409, 'JOB_NOT_EDITABLE');
  expectError(() => call(state, tuan, 'POST', uploadPath, { file }), 409, 'PREVIEW_UPLOAD_NOT_ALLOWED');
  job(state, jobId, 'in_progress');
  job(state, jobId, 'completed');
  expectError(() => call(state, tuan, 'POST', uploadPath, { file: { ...file, size: 6 * 1024 * 1024 } }),
    400, 'VALIDATION_ERROR', 'file');
  expectError(() => call(state, tuan, 'POST', uploadPath, { file: { ...file, mimeType: 'image/webp' } }),
    400, 'VALIDATION_ERROR', 'file');
  expectError(() => call(state, tuan, 'POST', uploadPath, { file: [file, file] }), 400, 'VALIDATION_ERROR', 'file');
  expectError(() => call(state, tuan, 'POST', uploadPath, { file, description: 'extra' }), 400, 'VALIDATION_ERROR', 'file');
  assert.deepEqual(gallery(state, id).photos, []);
  const photo = call(state, tuan, 'POST', uploadPath, { file });
  assert.equal(photo.status, 201);
  assert.equal(photo.body.id, 'preview-GS-1024-1');
  assert.deepEqual(gallery(state, id).photos, [photo.body]);
  const selected = select(state, id, [photo.body.id]);
  assert.equal(selected.canPayBalance, true);
  const edit = call(state, tuan, 'GET', `/api/jobs/job-${id}-edit`).body;
  assert.deepEqual(edit.selectedPhotos, [photo.body]);
  assert.equal(edit.assigneeId, tuan.id);
  assert.equal(edit.previewUpload.enabled, true);
  assert.deepEqual(select(state, id, []).selectedPhotoIds, []);
  assert.equal(state.jobs.filter(item => item.id === edit.id).length, 1);
});

test('quota reads the catalogue and a failed selection preserves what the customer saved', () => {
  const state = freshState();
  const id = 'GS-1033';
  const { photos, selectionLimit } = gallery(state, id);
  const ids = photos.map(photo => photo.id);
  assert.equal(selectionLimit, 30);
  assert.equal(new Set(ids).size, 31);
  const firstThirty = ids.slice(0, 30);
  assert.deepEqual(select(state, id, firstThirty).selectedPhotoIds, firstThirty);
  expectError(() => select(state, id, ids), 400, 'VALIDATION_ERROR', 'photoIds');
  expectError(() => select(state, id, [ids[0], ids[0]]), 400, 'VALIDATION_ERROR', 'photoIds');
  expectError(() => select(state, id, ['preview-GS-1031-1']), 400, 'VALIDATION_ERROR', 'photoIds');
  assert.deepEqual(gallery(state, id).selectedPhotoIds, firstThirty);
  assert.equal(select(state, id, []).canPayBalance, false);
  expectError(() => start(state, id, 'balance'), 409, 'PAYMENT_NOT_ELIGIBLE');
  state.catalogue.packages[0].photoQuota = 2;
  assert.equal(gallery(state, id).selectionLimit, 2);
  expectError(() => select(state, id, ids.slice(0, 3)), 400, 'VALIDATION_ERROR', 'photoIds');
});

test('balance payment rechecks the selection, and final delivery uses the same booking as Admin G10', () => {
  const state = freshState();
  const id = 'GS-1031';
  const editId = 'job-GS-1031-edit';
  job(state, editId, 'in_progress');
  expectError(() => job(state, editId, 'completed'), 409, 'JOB_NOT_EDITABLE');
  const first = start(state, id, 'balance').body;
  assert.equal(first.amount, 1260000);
  assert.equal(result(state, first, 'failure').body.status, 'failed');
  assert.equal(booking(state, id).payment.balanceStatus, 'pending');
  const payment = start(state, id, 'balance').body;
  const picks = gallery(state, id).selectedPhotoIds;
  select(state, id, []);
  expectError(() => result(state, payment, 'success'), 409, 'PAYMENT_NOT_ELIGIBLE');
  assert.equal(call(state, linh, 'GET', `/api/payments/${payment.id}`).body.status, 'pending');
  select(state, id, picks);
  assert.equal(result(state, payment, 'success').body.status, 'succeeded');
  const paid = booking(state, id);
  assert.equal(paid.status, 'booked');
  assert.equal(paid.payment.balanceStatus, 'paid');
  assert.equal(result(state, payment, 'success').body.status, 'succeeded');
  assert.deepEqual(booking(state, id), paid);
  expectError(() => select(state, id, picks), 409, 'SELECTION_NOT_ALLOWED');
  job(state, editId, 'completed');
  assert.equal(gallery(state, id).photosReady, true);
  expectError(() => call(state, linh, 'POST', `/api/bookings/${id}/receive`), 409, 'DELIVERY_NOT_READY');

  const finalFileUrl = '/demo/gs-1027-final.webp';
  call(state, admin, 'PATCH', `/api/bookings/${id}/final-link`, { finalFileUrl });
  assert.equal(gallery(state, id).finalFileUrl, null);
  const received = call(state, linh, 'POST', `/api/bookings/${id}/receive`).body;
  assert.equal(received.finalFileUrl, finalFileUrl);
  assert.equal(received.bookingStatus, 'completed');
  assert.deepEqual(call(state, linh, 'POST', `/api/bookings/${id}/receive`).body, received);
  assert.equal(booking(state, id).status, 'completed');
  assert.equal(gallery(state, id).finalFileUrl, finalFileUrl);
});

test('reschedule preserves unchanged work, resets changed work and recomputes the reminder; cancel is read-only', () => {
  const state = freshState();
  const id = storyBooking(state);
  result(state, start(state, id).body, 'success');
  call(state, mai, 'PATCH', `/api/jobs/job-${id}-makeup`, { status: 'in_progress' });
  job(state, `job-${id}-shoot`, 'in_progress');
  const before = structuredClone(state);
  const clash = { ...storySchedule, makeup: { ...storySchedule.makeup,
    startsAt: '2026-10-24T08:00:00+07:00', endsAt: '2026-10-24T09:00:00+07:00' } };
  expectError(() => call(state, admin, 'PATCH', `/api/bookings/${id}/schedule`, { schedule: clash }), 409);
  assert.deepEqual(state, before);

  state.settings.reminderOffsetHours = 12;
  const moved = { ...storySchedule, shoot: { ...storySchedule.shoot,
    startsAt: '2026-10-24T15:00:00+07:00', endsAt: '2026-10-24T17:00:00+07:00' } };
  call(state, admin, 'PATCH', `/api/bookings/${id}/schedule`, { schedule: moved });
  assert.equal(call(state, mai, 'GET', `/api/jobs/job-${id}-makeup`).body.status, 'in_progress');
  const changed = call(state, tuan, 'GET', `/api/jobs/job-${id}-shoot`).body;
  assert.equal(changed.status, 'pending');
  assert.equal(changed.startsAt, moved.shoot.startsAt);
  assert.equal(reminders(state)[0].scheduledAt, '2026-10-23T18:00:00.000Z');
  assert.deepEqual(state.jobs.filter(item => item.bookingId !== id), before.jobs.filter(item => item.bookingId !== id));
  call(state, admin, 'POST', `/api/bookings/${id}/cancel`);
  assert.equal(reminders(state)[0].emailStatus, 'cancelled');
  assert.equal(call(state, tuan, 'GET', `/api/jobs/job-${id}-shoot`).body.status, 'cancelled');
  expectError(() => job(state, `job-${id}-shoot`, 'in_progress'), 409, 'JOB_NOT_EDITABLE');
});

test('reassigning a completed edit hides a stale final link until the new job is complete', () => {
  const state = freshState();
  const id = 'GS-1032';
  const editId = 'job-GS-1032-edit';
  const alternate = { id: 'staff-alt', role: 'staff' };
  state.availability.photographers.push({ id: alternate.id, name: 'Nhân viên khác', busy: [] });
  assert.equal(gallery(state, id).canReceive, true);
  const fixture = state.bookings.find(item => item.id === id);
  const moved = { ...fixture.schedule, shoot: { ...fixture.schedule.shoot, staffId: alternate.id } };
  call(state, admin, 'PATCH', `/api/bookings/${id}/schedule`, { schedule: moved });
  assert.equal(gallery(state, id).photosReady, false);
  assert.equal(gallery(state, id).finalFileUrl, null);
  expectError(() => call(state, linh, 'POST', `/api/bookings/${id}/receive`), 409, 'DELIVERY_NOT_READY');
  expectError(() => call(state, tuan, 'GET', `/api/jobs/${editId}`), 404, 'NOT_FOUND');
  assert.equal(call(state, alternate, 'GET', `/api/jobs/${editId}`).body.status, 'pending');
});

test('received and active galleries are detached from shared state', () => {
  const state = freshState();
  const id = 'GS-1032';
  const sent = call(state, linh, 'POST', `/api/bookings/${id}/receive`).body;
  assert.equal(sent.bookingStatus, 'completed');
  assert.equal(sent.finalFileUrl, '/demo/gs-1027-final.webp');
  sent.photos.length = 0;
  sent.payment.balanceStatus = 'pending';
  const readAgain = gallery(state, id);
  assert.equal(readAgain.payment.balanceStatus, 'paid');
  assert.equal(readAgain.photos.length, 1);
  assert.equal(readAgain.finalFileUrl, '/demo/gs-1027-final.webp');
});

const exampleUsers = { linh, mai, tuan, thao: admin };
const extraFields = '\u0000extraFields';
const extraItems = '\u0000extraItems';

function parseExpectedBody(json) {
  return JSON.parse(json
    .replace(/([{,])\s*…\s*}/g, (_, prefix) => prefix + JSON.stringify(extraFields) + ': true}')
    .replace(/([\[,])\s*…\s*\]/g, (_, prefix) => prefix + JSON.stringify(extraItems) + ']'));
}

function assertExampleBody(expected, actual, path = '$') {
  if (expected === '…') return;
  if (Array.isArray(expected)) {
    assert.ok(Array.isArray(actual), path + ' must be an array');
    const open = expected.at(-1) === extraItems;
    const items = open ? expected.slice(0, -1) : expected;
    assert.ok(open ? actual.length >= items.length : actual.length === items.length, path + ' array length');
    for (const [index, item] of items.entries()) assertExampleBody(item, actual[index], path + '[' + index + ']');
    return;
  }
  if (expected && typeof expected === 'object') {
    assert.ok(actual && typeof actual === 'object' && !Array.isArray(actual), path + ' must be an object');
    const keys = Object.keys(expected).filter(key => key !== extraFields);
    if (!expected[extraFields]) assert.deepEqual(Object.keys(actual).sort(), keys.sort(), path + ' fields');
    for (const key of keys) {
      assert.ok(Object.hasOwn(actual, key), path + '.' + key + ' missing');
      assertExampleBody(expected[key], actual[key], path + '.' + key);
    }
    return;
  }
  assert.equal(actual, expected, path);
}

async function requestFromExample(language, text) {
  const tokenName = text.match(/\{\{token:(\w+)\}\}/)?.[1];
  if (tokenName) assert.ok(Object.hasOwn(exampleUsers, tokenName), 'Unknown demo alias: ' + tokenName);
  const user = exampleUsers[tokenName];
  if (language === 'sh') {
    const upload = text.match(/curl -i http:\/\/localhost:3001(\/api\/\S+).*?-F "file=@(.+);type=([^"]+)"/);
    assert.ok(upload, 'Unsupported upload example');
    const [, path, filename, mimeType] = upload;
    const generated = filename.match(/^\{\{file:[^:]+:(\d+)MB\}\}$/);
    const size = generated ? Number(generated[1]) * 1024 ** 2 : (await readFile(join(repo, filename))).length;
    return { user, method: 'POST', path, body: { file: { mimeType, size } } };
  }
  const [method, path] = text.split('\n', 1)[0].split(' ');
  const [, json] = text.split(/\n\n/);
  return { user, method, path, body: json === undefined ? undefined : JSON.parse(json) };
}

function handleExample(state, { user, method, path, body }) {
  try {
    return call(state, user, method, path, body);
  } catch (error) {
    if (!Number.isInteger(error.status)) throw error;
    const { code, message, fieldErrors, conflicts } = error;
    return {
      status: error.status,
      body: { error: { code, message, ...(fieldErrors && { fields: fieldErrors }), ...(conflicts && { conflicts }) } },
    };
  }
}

test('all 40 committed M03 examples match handler status and documented body in order', async context => {
  const resources = ['06-payments.md', '07-reminders.md', '08-jobs.md', '09-gallery.md'];
  const state = freshState();
  storyBooking(state);
  let total = 0;
  for (const resource of resources) {
    const doc = execFileSync('git', ['show', 'HEAD:docs/api/' + resource], { cwd: repo, encoding: 'utf8' });
    const blocks = [...doc.matchAll(/^\x60{3}(http|sh)\n([\s\S]*?)^\x60{3}$/gm)];
    assert.equal(blocks.length % 2, 0, resource + ' request/response pairs');
    for (let index = 0; index < blocks.length; index += 2) {
      const [, language, requestText] = blocks[index];
      const [, answerLanguage, answerText] = blocks[index + 1];
      const request = await requestFromExample(language, requestText);
      const header = answerText.match(/^HTTP\/1\.1 (\d{3}) /);
      assert.equal(answerLanguage, 'http');
      assert.ok(header, 'Missing status in ' + resource);
      const [, json] = answerText.trimEnd().split(/\n\n/);
      total += 1;
      await context.test(total + '. ' + request.method + ' ' + request.path, () => {
        const actual = handleExample(state, request);
        assert.equal(actual.status, Number(header[1]));
        if (json !== undefined) assertExampleBody(parseExpectedBody(json), actual.body);
      });
    }
  }
  assert.equal(total, 40);
});
