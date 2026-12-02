import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { copyFile, mkdir, mkdtemp, readFile, realpath, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { confirmDeposit, receiveFinalFiles } from '../../../mock/lib/booking-transitions.mjs';
import { createState, demo, dispatch, planBookingWork, routes } from './m02-test-fixture.mjs';

const checkerPath = new URL('../../../docs/pa3/requirements/contract-check.mjs', import.meta.url);
const contractFiles = ['03-chat.md', '04-schedule.md', '05-bookings.md', '10-admins.md', '11-settings.md'];
const authRoute = '/api/auth/login';
const fixturePassword = 'm02-fixture-password';
const writeUtf8 = (path, content) => writeFile(path, content, 'utf8');
const execute = promisify(execFile);

function signInFixture(body) {
  const account = Object.entries(demo).find(([, user]) => user.email === body?.email);
  if (!account || body.password !== fixturePassword) {
    return { status: 401, body: { message: 'Invalid fixture credentials.' } };
  }
  const [token, { id, name, role }] = account;
  return { status: 200, body: { token, user: { id, name, role } } };
}

function signInExample() {
  const body = { email: demo.thao.email, password: fixturePassword };
  const expected = signInFixture(body).body;
  return [
    '# Fixture sign-in for the M02 checker',
    '```http', `POST ${authRoute}`, 'Content-Type: application/json', '', JSON.stringify(body), '```', '',
    '```http', 'HTTP/1.1 200 OK', 'Content-Type: application/json', '', JSON.stringify(expected), '```', '',
  ].join('\n');
}

async function writeCheckerFixture(root) {
  const source = new URL('../../../docs/api/', import.meta.url);
  const target = join(root, 'docs', 'api');
  const handoff = await readFile(new URL('../../../docs/handoffs/nguyen.md', import.meta.url), 'utf8');
  const table = handoff.split('## Endpoint để Vinh ghép vào index')[1]?.split('\n## ')[0] ?? '';
  const entries = table.split(/\r?\n/).filter(line => /^\| (GET|POST|PATCH|PUT) \| `\/api\//.test(line));
  assert.equal(entries.length, routes.length, 'Every M02 route must be listed in the handoff.');

  const index = [
    '# API index for the M02 checker',
    '',
    '| Method | Path | Role | Bước | Contract |',
    '| --- | --- | --- | --- | --- |',
    `| POST | \`${authRoute}\` | Fixture sign-in | | 00-fixture-auth.md |`,
    ...entries,
    '',
  ].join('\n');
  const accounts = [
    '## Demo Accounts',
    '',
    '| Name in examples | Role | E-mail | Password |',
    '| --- | --- | --- | --- |',
    ...Object.entries(demo).map(([key, user]) =>
      `| ${key} | ${user.role} | ${user.email} | ${fixturePassword} |`),
    '',
  ].join('\n');
  await mkdir(target, { recursive: true });
  await Promise.all([
    ...contractFiles.map(name => copyFile(new URL(name, source), join(target, name))),
    writeUtf8(join(target, '00-fixture-auth.md'), signInExample()),
    writeUtf8(join(target, 'README.md'), index),
    writeUtf8(join(root, 'FRONTEND.md'), accounts),
  ]);
}

async function checkContracts(base) {
  const parent = await realpath(tmpdir());
  const root = await mkdtemp(join(parent, 'gradstudio-m02-contract-'));
  try {
    await writeCheckerFixture(root);
    const reportPath = join(root, 'report.json');
    const { stdout } = await execute(process.execPath, [
      fileURLToPath(checkerPath), '--repo', root, '--base', base, '--json', reportPath,
    ], { timeout: 20000, encoding: 'utf8' }).catch(error => {
      assert.fail(error.stdout || error.stderr || error.message);
    });
    const report = JSON.parse(await readFile(reportPath, 'utf8'));
    return { report, stdout };
  } finally {
    const actualRoot = await realpath(root);
    assert.equal(dirname(actualRoot), parent);
    assert(basename(actualRoot).startsWith('gradstudio-m02-contract-'));
    await rm(actualRoot, { recursive: true, force: true });
  }
}

async function serveTestRequests(state, run) {
  const server = createServer(async (request, response) => {
    try {
      let text = '';
      for await (const chunk of request) text += chunk;
      const token = (request.headers.authorization ?? '').match(/^Bearer (\w+)$/)?.[1];
      const body = text ? JSON.parse(text) : null;
      const result = request.method === 'POST' && request.url === authRoute
        ? signInFixture(body)
        : dispatch(state, request.method, request.url, body, demo[token]);
      response.writeHead(result.status, { 'Content-Type': 'application/json' });
      response.end(JSON.stringify(result.body));
    } catch (error) {
      response.writeHead(error.status ?? 500, { 'Content-Type': 'application/json' });
      response.end(JSON.stringify({
        message: error.message,
        ...(error.fieldErrors ? { fieldErrors: error.fieldErrors } : {}),
        ...(error.conflicts ? { conflicts: error.conflicts } : {}),
      }));
    }
  });
  try {
    await new Promise((resolveListen, reject) => {
      server.once('error', reject);
      server.listen(0, '127.0.0.1', resolveListen);
    });
    return await run(`http://127.0.0.1:${server.address().port}`);
  } finally {
    if (server.listening) await new Promise(done => server.close(done));
  }
}

const storySchedule = {
  makeup: { staffId: 'staff-mai', startsAt: '2026-10-24T13:00:00+07:00', endsAt: '2026-10-24T14:00:00+07:00' },
  shoot: { staffId: 'staff-tuan', roomId: 'room-b', startsAt: '2026-10-24T14:00:00+07:00', endsAt: '2026-10-24T16:00:00+07:00' },
};
const movedSchedule = {
  makeup: { staffId: 'staff-mai', startsAt: '2026-10-25T15:00:00+07:00', endsAt: '2026-10-25T16:00:00+07:00' },
  shoot: { staffId: 'staff-tuan', roomId: 'room-b', startsAt: '2026-10-25T16:00:00+07:00', endsAt: '2026-10-25T18:00:00+07:00' },
};

function createStoryBooking(state) {
  const conversation = '/api/conversations/conv-linh-01';
  const proposal = dispatch(state, 'POST', conversation + '/proposals', { schedule: storySchedule }, demo.thao).body;
  dispatch(state, 'POST', conversation + `/proposals/${proposal.id}/decision`, { decision: 'accept' }, demo.linh);
  return dispatch(state, 'POST', '/api/bookings', {
    conversationId: 'conv-linh-01', proposalId: proposal.id,
  }, demo.thao).body;
}

test('supplied checker runs 30 M02 HTTP examples and resolves demo-account tokens', async context => {
  const state = await createState();
  const { report, stdout } = await serveTestRequests(state, checkContracts);
  assert.equal(report.fails, 0, stdout);
  assert.equal(report.examples.length, 31);
  assert.equal(report.covered.length, routes.length + 1);
  assert(report.covered.includes(`POST ${authRoute}`));
  assert(report.examples.every(item => item.ok && item.expected === item.status));
  for (const item of report.examples.filter(item => item.status < 400)) {
    assert.deepEqual(item.notes, [], item.where + ': fields and values must match.');
  }
  context.diagnostic(stdout.split(/\r?\n/).find(line => line.includes('examples answered as written')));
  context.diagnostic(`Endpoint coverage ${report.covered.length}/${report.endpoints.length} (includes fixture sign-in)`);
  assert.equal(state.bookings.find(item => item.id === 'GS-1024').status, 'pending_deposit');
  assert.equal(state.bookings.find(item => item.id === 'GS-1026').status, 'cancelled');
  assert.equal(state.bookings.find(item => item.id === 'GS-1027').status, 'booked');
});

test('booking holds no slot before deposit; clash and duplicate deposit preserve consistent work', async () => {
  const state = await createState();
  const { id } = createStoryBooking(state);
  assert.equal(id, 'GS-1024');
  assert(!state.jobs.some(item => item.bookingId === id));
  const available = () => dispatch(state, 'POST', '/api/schedule/check', { schedule: storySchedule }, demo.thao).body;
  assert(available().available);
  assert.throws(() => confirmDeposit(state, id), { status: 503 });
  const old = structuredClone(state);
  state.availability.rooms[0].busy.push({
    startsAt: storySchedule.shoot.startsAt,
    endsAt: storySchedule.shoot.endsAt,
  });
  const clashState = structuredClone(state);
  assert.throws(() => confirmDeposit(state, id, planBookingWork), { status: 409 });
  assert.deepEqual(state, clashState);
  state.availability.rooms[0].busy.pop();
  assert.deepEqual(state, old);
  const result = confirmDeposit(state, id, planBookingWork);
  assert.equal(result.status, 'booked');
  assert.equal(result.payment.depositStatus, 'paid');
  const bookedState = structuredClone(state);
  confirmDeposit(state, id, () => assert.fail('duplicate work planner call'));
  assert.deepEqual(state, bookedState);
  assert(!available().available);
});

test('settings update preserves existing reminders; reschedule uses current offset', async () => {
  const state = await createState();
  const { id } = createStoryBooking(state);
  confirmDeposit(state, id, planBookingWork);
  const before = structuredClone(state.reminders.find(item => item.bookingId === id));
  assert.equal(before.scheduledAt, '2026-10-23T06:00:00.000Z');
  dispatch(state, 'PUT', '/api/settings', {
    openingHours: { opensAt: '08:00', closesAt: '19:00' }, reminderOffsetHours: 48,
  }, demo.superadmin);
  assert.deepEqual(state.reminders.find(item => item.bookingId === id), before);
  const snapshot = structuredClone(state);
  const overlapping = state.bookings.find(item => item.id === 'GS-1026').schedule;
  assert.throws(() => dispatch(state, 'PATCH', `/api/bookings/${id}/schedule`, {
    schedule: overlapping,
  }, demo.thao), { status: 409 });
  assert.deepEqual(state, snapshot);
  assert.throws(() => dispatch(state, 'PATCH', `/api/bookings/${id}/schedule`, {
    schedule: movedSchedule,
  }, demo.thao, () => { throw new Error('work integration failure'); }), /work integration failure/);
  assert.deepEqual(state, snapshot);
  const move = dispatch(state, 'PATCH', `/api/bookings/${id}/schedule`, { schedule: movedSchedule }, demo.thao);
  assert.equal(move.status, 200);
  assert.equal(state.reminders.find(item => item.bookingId === id).scheduledAt, '2026-10-23T08:00:00.000Z');
  assert.equal(state.reminders.filter(item => item.bookingId === id).length, 1);
  assert.equal(state.jobs.find(item => item.bookingId === id && item.type === 'shoot').startsAt, movedSchedule.shoot.startsAt);
  dispatch(state, 'POST', `/api/bookings/${id}/cancel`, null, demo.thao);
  assert(!state.jobs.some(item => item.bookingId === id));
  assert(!state.reminders.some(item => item.bookingId === id));
});

test('roles, field errors and gallery gate protect M02 records', async () => {
  const state = await createState();
  const { id } = createStoryBooking(state);
  assert.throws(() => dispatch(state, 'GET', `/api/bookings/${id}`, null, demo.other), { status: 404 });
  assert.throws(() => dispatch(state, 'GET', '/api/settings', null, demo.thao), { status: 403 });
  assert.throws(() => dispatch(state, 'GET', '/api/admins', null, null), { status: 401 });
  assert.throws(() => dispatch(state, 'POST', '/api/admins', {
    name: '', email: 'invalid', password: '123', role: 'superadmin',
  }, demo.superadmin), error => error.status === 400
    && ['name', 'email', 'password', 'role'].every(field => field in error.fieldErrors));
  const invalidDate = { ...storySchedule, shoot: { ...storySchedule.shoot, startsAt: '2026-02-30T14:00:00+07:00' } };
  assert.throws(() => dispatch(state, 'POST', '/api/schedule/check', { schedule: invalidDate }, demo.thao),
    error => error.status === 400 && 'schedule.shoot.startsAt' in error.fieldErrors);
  assert.throws(() => dispatch(state, 'PATCH', '/api/bookings/GS-1027/final-link', {
    finalFileUrl: 'https://test:pass@gradstudio.test/file',
  }, demo.thao), error => error.status === 400 && 'finalFileUrl' in error.fieldErrors);

  const link = { finalFileUrl: '/demo/gs-1027-final.webp' };
  assert.throws(() => dispatch(state, 'PATCH', `/api/bookings/${id}/final-link`, link, demo.thao), { status: 409 });
  assert.throws(() => receiveFinalFiles(state, 'GS-1027', demo.other.id), { status: 409 });
  const saved = dispatch(state, 'PATCH', '/api/bookings/GS-1027/final-link', link, demo.thao).body;
  assert.equal(saved.status, 'booked');
  const customerView = dispatch(state, 'GET', '/api/bookings/GS-1027', null, demo.other).body;
  assert(!('finalFileUrl' in customerView));
  assert.equal(receiveFinalFiles(state, 'GS-1027', demo.other.id).status, 'completed');
});

test('Admin can attach a catalogue package when proposing in a G3 conversation without a package', async () => {
  const state = await createState();
  const body = {
    message: {
      type: 'booking_request',
      request: { shootTypeId: 'graduation-individual', preferredDate: '2026-10-24', preferredTime: '09:00', extraIds: [] },
    },
  };
  const conversation = dispatch(state, 'POST', '/api/conversations', body, demo.linh).body;
  const target = '/api/conversations/' + conversation.id;
  assert.equal(conversation.packageId, null);
  assert.throws(() => dispatch(state, 'POST', target + '/proposals', { schedule: storySchedule }, demo.thao),
    error => error.status === 400 && 'packageId' in error.fieldErrors);
  const proposed = dispatch(state, 'POST', target + '/proposals', {
    packageId: 'graduation-premium', schedule: storySchedule,
  }, demo.thao);
  assert.equal(proposed.status, 201);
  assert.equal(dispatch(state, 'GET', target, null, demo.linh).body.packageId, 'graduation-premium');
});

test('demo final link has a local WebP asset in the Vite public folder', async () => {
  const asset = await readFile(new URL('../../../client/public/demo/gs-1027-final.webp', import.meta.url));
  const source = await readFile(new URL('../../../assets/images/pexels-12794087.webp', import.meta.url));
  assert(asset.equals(source));
  assert.equal(asset.subarray(8, 12).toString(), 'WEBP');
});
