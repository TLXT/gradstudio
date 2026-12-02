import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { request } from 'node:http';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { test } from 'node:test';

const evidence = dirname(fileURLToPath(import.meta.url));
const root = resolve(evidence, '../../..');
const entry = resolve(root, 'mock/server.mjs');
const requestLog = [];
const cliLog = [];
const results = [];

function call(base, method, path, body, headers = {}) {
  const bytes = body === undefined ? null : Buffer.from(typeof body === 'string' ? body : JSON.stringify(body));
  return new Promise((accept, reject) => {
    const req = request(new URL(path, base), {
      method,
      headers: { ...(bytes ? { 'Content-Type': 'application/json', 'Content-Length': bytes.length } : {}), ...headers },
    }, res => {
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8');
        try { accept({ status: res.statusCode, headers: res.headers, body: JSON.parse(text) }); }
        catch (error) { reject(new Error(`Non-JSON response ${res.statusCode}: ${text}`, { cause: error })); }
      });
    });
    req.setTimeout(10000, () => req.destroy(new Error('Request timed out')));
    req.on('error', reject);
    req.end(bytes);
  });
}

async function withServer(createMockServer, mode, action, options = {}) {
  const app = await createMockServer({
    mode,
    log: line => requestLog.push({ mode, line }),
    ...options,
  });
  app.listen(0, '127.0.0.1');
  await once(app, 'listening');
  try { return await action(`http://127.0.0.1:${app.address().port}`, app); }
  finally { await new Promise((done, reject) => app.close(error => error ? reject(error) : done())); }
}

async function startCli(port) {
  const env = { ...process.env, MOCK_MODE: 'normal' };
  if (port === undefined) delete env.PORT;
  else env.PORT = String(port);
  const child = spawn(process.execPath, ['mock/server.mjs'], { cwd: root, env, windowsHide: true });
  let stderr = '';
  child.stdout.on('data', chunk => cliLog.push(chunk.toString('utf8')));
  const ready = new Promise((accept, reject) => {
    const timer = setTimeout(() => { child.kill(); reject(new Error(`CLI startup timeout: ${stderr}`)); }, 10000);
    child.stderr.on('data', chunk => {
      stderr += chunk;
      const match = stderr.match(/listening PORT=(\d+)/);
      if (match) { clearTimeout(timer); accept(`http://127.0.0.1:${match[1]}`); }
    });
    child.once('error', error => { clearTimeout(timer); reject(error); });
    child.once('exit', code => { clearTimeout(timer); reject(new Error(`CLI exited ${code}: ${stderr}`)); });
  });
  return { child, base: await ready };
}

async function stopCli(child) {
  if (child.exitCode !== null || child.signalCode !== null) return;
  const exited = once(child, 'exit');
  child.kill();
  await exited;
}

test('P04 core/auth/catalogue theo contract commit trước mock', async t => {
  assert.ok(existsSync(entry), 'P04: mock/server.mjs chưa tồn tại — cần triển khai entry point.');
  const { createMockServer, readConfig } = await import(pathToFileURL(entry));
  const { createState } = await import(pathToFileURL(resolve(root, 'mock/lib/state.mjs')));
  const { serializeError, MockError, requireRole } = await import(pathToFileURL(resolve(root, 'mock/lib/http.mjs')));
  const { applyMode } = await import(pathToFileURL(resolve(root, 'mock/lib/modes.mjs')));
  const contract = await readFile(resolve(root, 'docs/api/02-catalogue.md'), 'utf8');
  const expectedCatalogue = JSON.parse(contract.match(/HTTP\/1\.1 200 OK\r?\nContent-Type: application\/json; charset=utf-8\r?\n\r?\n([\s\S]*?)\r?\n```/)[1]);
  const accounts = [
    ['linh', 'customer-linh', 'customer'], ['thao', 'admin-thao', 'admin'],
    ['mai', 'staff-mai', 'staff'], ['tuan', 'staff-tuan', 'staff'],
    ['superadmin', 'user-superadmin', 'superadmin'],
  ];
  async function check(name, run) {
    await t.test(name, async () => {
      const start = performance.now();
      try { await run(); results.push({ name, result: 'PASS', ms: Math.round(performance.now() - start) }); }
      catch (error) { results.push({ name, result: 'FAIL', message: error.message }); throw error; }
    });
  }
  try {
    await check('config PORT mặc định 3001, override và mode không hợp lệ', () => {
      assert.deepEqual(readConfig({}), { port: 3001, mode: 'normal' });
      assert.deepEqual(readConfig({ PORT: '43210', MOCK_MODE: 'slow' }), { port: 43210, mode: 'slow' });
      assert.throws(() => readConfig({ PORT: '-1' }), /PORT/);
      assert.throws(() => readConfig({ MOCK_MODE: 'unknown' }), /MOCK_MODE/);
    });
    await check('5 tài khoản / 4 roles, Bearer và response không lộ password', () => withServer(createMockServer, 'normal', async base => {
      for (const [name, id, role] of accounts) {
        const login = await call(base, 'POST', '/api/auth/login', { email: `${name}@gradstudio.test`, password: `${name}-demo` });
        assert.equal(login.status, 200);
        assert.equal(login.body.token, `token-${id}`);
        assert.equal(login.body.user.role, role);
        assert.equal(login.body.user.id, id);
        assert.deepEqual(Object.keys(login.body.user).sort(), ['email', 'id', 'name', 'role']);
        const me = await call(base, 'GET', '/api/auth/me', undefined, { Authorization: `Bearer ${login.body.token}` });
        assert.deepEqual(me.body, { user: login.body.user });
      }
    }));
    await check('validation login: field errors, password nguyên vẹn, Unicode limits', () => withServer(createMockServer, 'normal', async base => {
      const missing = await call(base, 'POST', '/api/auth/login', {});
      assert.equal(missing.status, 400);
      assert.deepEqual(missing.body.error.fieldErrors, { email: 'Vui lòng nhập email.', password: 'Vui lòng nhập mật khẩu.' });
      const normalized = await call(base, 'POST', '/api/auth/login', { email: ' LINH@GRADSTUDIO.TEST ', password: 'linh-demo' });
      assert.equal(normalized.status, 200);
      for (const body of [
        { email: 'linh@gradstudio.test', password: ' linh-demo' },
        { email: 'linh@gradstudio.test', password: 'wrong-password' },
        { email: 'linh@gradstudio.test', password: '😀'.repeat(128) },
      ]) assert.equal((await call(base, 'POST', '/api/auth/login', body)).status, 401);
      const long = await call(base, 'POST', '/api/auth/login', { email: 'linh@gradstudio.test', password: '😀'.repeat(129) });
      assert.equal(long.status, 400);
      assert.ok(long.body.error.fieldErrors.password);
      const forged = await call(base, 'POST', '/api/auth/login', { email: 'linh@gradstudio.test', password: 'linh-demo', role: 'superadmin' });
      assert.equal(forged.status, 400);
      assert.equal(forged.body.error.fieldErrors.role, 'Trường không được hỗ trợ.');
      const invalid = await call(base, 'POST', '/api/auth/login', '{');
      assert.equal(invalid.body.error.code, 'INVALID_JSON');
      assert.equal(invalid.status, 400);
      assert.equal((await call(base, 'POST', '/api/auth/login', {}, { 'Content-Type': 'text/plain' })).status, 415);
      for (const body of [null, [], 1]) {
        const res = await call(base, 'POST', '/api/auth/login', body);
        assert.equal(res.status, 400);
        assert.equal(res.body.error.fieldErrors.body, 'Body phải là object JSON.');
      }
    }));
    await check('catalogue khớp example; shared normalized state không rò internal price', async () => {
      const state = await createState();
      assert.equal(state.catalogue.packages.find(p => p.id === 'graduation-premium').price, 1800000);
      assert.equal(state.catalogue.packages.find(p => p.id === 'package-yearbook').price, null);
      assert.ok(!('packages' in state.catalogue.services[0]));
      await withServer(createMockServer, 'normal', async base => {
        const response = await call(base, 'GET', '/api/catalogue', undefined, { Authorization: 'Bearer made-up' });
        assert.equal(response.status, 200);
        assert.deepEqual(response.body, expectedCatalogue);
        assert.equal(response.headers['cache-control'], 'no-store');
        assert.match(response.headers['content-type'], /application\/json.*utf-8/);
      }, { state });
    });
    await check('401/404/405, query/body errors và route M02 được bảo vệ', () => withServer(createMockServer, 'normal', async base => {
      assert.equal((await call(base, 'GET', '/api/auth/me')).status, 401);
      assert.equal((await call(base, 'GET', '/api/auth/me', undefined, { Authorization: 'Bearer token-made-up' })).status, 401);
      assert.equal((await call(base, 'GET', '/api/conversations')).status, 401);
      assert.equal((await call(base, 'GET', '/api/unknown-pa3-route')).status, 404);
      const wrongMethod = await call(base, 'POST', '/api/catalogue', {});
      assert.equal(wrongMethod.status, 405);
      assert.equal(wrongMethod.headers.allow, 'GET');
      const query = await call(base, 'GET', '/api/catalogue?q=tot-nghiep');
      assert.equal(query.status, 400);
      assert.deepEqual(query.body.error.fieldErrors, { 'query.q': 'Tham số q không được hỗ trợ.' });
      const body = await call(base, 'GET', '/api/catalogue', { invalid: true });
      assert.equal(body.status, 400);
      assert.equal(body.body.error.fieldErrors.body, 'GET không chấp nhận body.');
    }));
    await check('users là cùng store: account thêm vào RAM login được, state mới reset', async () => {
      const state = await createState();
      state.users.push({ id: 'user-p04-ram', name: 'P04 test', role: 'admin', email: 'ram@gradstudio.test', password: 'ram-demo' });
      await withServer(createMockServer, 'normal', async base => {
        const login = await call(base, 'POST', '/api/auth/login', { email: 'ram@gradstudio.test', password: 'ram-demo' });
        assert.equal(login.status, 200);
        assert.equal(login.body.user.id, 'user-p04-ram');
      }, { state });
      assert.ok(!(await createState()).users.some(user => user.id === 'user-p04-ram'));
    });
    await check('normal khoảng 150ms; slow 2s', async () => {
      for (const [mode, lower] of [['normal', 120], ['slow', 1850]]) {
        await withServer(createMockServer, mode, async base => {
          const before = performance.now();
          assert.equal((await call(base, 'GET', '/api/catalogue')).status, 200);
          const elapsed = performance.now() - before;
          assert.ok(elapsed >= lower, `${mode}: ${elapsed}ms`);
          results.push({ observation: 'response-delay', mode, ms: Math.round(elapsed) });
        });
      }
    });
    await check('error mode: login còn hoạt động, mọi API khác trả 500 chung', () => withServer(createMockServer, 'error', async base => {
      assert.equal((await call(base, 'POST', '/api/auth/login', { email: 'linh@gradstudio.test', password: 'linh-demo' })).status, 200);
      for (const path of ['/api/auth/me', '/api/catalogue', '/api/not-registered']) {
        const response = await call(base, 'GET', path);
        assert.equal(response.status, 500);
        assert.deepEqual(response.body, { error: { code: 'MOCK_ERROR', message: 'Server giả đang ở chế độ lỗi.', fieldErrors: {} } });
      }
    }));
    await check('empty: mọi array rỗng, object/auth giữ shape, không sửa state seed', async () => {
      const state = await createState();
      const original = structuredClone(state);
      await withServer(createMockServer, 'empty', async base => {
        const response = await call(base, 'GET', '/api/catalogue');
        assert.equal(response.status, 200);
        for (const key of ['services', 'shootTypes', 'extras', 'photos', 'reviews']) assert.deepEqual(response.body[key], []);
        assert.ok(response.body.studio && !Array.isArray(response.body.studio));
        assert.deepEqual(response.body.studio.processSteps, []);
        const login = await call(base, 'POST', '/api/auth/login', { email: 'linh@gradstudio.test', password: 'linh-demo' });
        assert.equal(login.body.user.id, 'customer-linh');
        assert.deepEqual((await call(base, 'GET', '/api/auth/me', undefined, { Authorization: `Bearer ${login.body.token}` })).body, { user: login.body.user });
      }, { state });
      assert.deepEqual(state, original);
      const object = { one: { items: [1], nested: { choices: [2] } }, flags: false };
      assert.deepEqual(applyMode(object, 'empty'), { one: { items: [], nested: { choices: [] } }, flags: false });
      assert.deepEqual(object.one.items, [1]);
    });
    await check('serializer giữ fieldErrors/conflicts; guard từ role thật, không lộ exception nội bộ', () => {
      const conflicts = [{ resourceType: 'staff', resourceId: 'staff-mai', startsAt: '2026-10-24T08:00:00+07:00', endsAt: '2026-10-24T12:00:00+07:00', reason: 'Mai bận 08:00–12:00.' }];
      const failure = Object.assign(new Error('Mai bận 08:00–12:00.'), { status: 409, fieldErrors: { 'schedule.makeup.startsAt': 'Đổi giờ makeup.' }, conflicts });
      const serialized = serializeError(failure);
      assert.equal(serialized.status, 409);
      assert.deepEqual(serialized.body.error.conflicts, conflicts);
      assert.equal(serialized.body.error.fieldErrors['schedule.makeup.startsAt'], 'Đổi giờ makeup.');
      assert.deepEqual(serializeError(new Error('secret-internal-stack')).body, { error: { code: 'INTERNAL_ERROR', message: 'Không thể xử lý yêu cầu. Vui lòng thử lại.', fieldErrors: {} } });
      assert.throws(() => requireRole({ role: 'customer' }, ['admin']), error => error instanceof MockError && error.status === 403);
      assert.throws(() => requireRole(null, ['admin']), error => error.status === 401);
    });
    await check('CLI Node process restart: token vẫn hợp lệ và PORT override có tác dụng', async () => {
      let cli = await startCli(0);
      let token;
      try {
        const login = await call(cli.base, 'POST', '/api/auth/login', { email: 'linh@gradstudio.test', password: 'linh-demo' });
        token = login.body.token;
      } finally { await stopCli(cli.child); }
      cli = await startCli(0);
      try {
        const me = await call(cli.base, 'GET', '/api/auth/me', undefined, { Authorization: `Bearer ${token}` });
        assert.equal(me.status, 200);
        assert.equal(me.body.user.id, 'customer-linh');
      } finally { await stopCli(cli.child); }
    });
    await check('một log method/path/status mỗi request; không log body/password/token', () => {
      assert.ok(requestLog.length > 30);
      for (const { line } of requestLog) {
        assert.match(line, /^(GET|POST) \/[^\s]* \d{3}$/);
        assert.ok(!line.includes('linh-demo') && !line.includes('token-customer-linh'));
      }
    });
  } finally {
    await writeFile(resolve(evidence, 'p04-results.json'), JSON.stringify({
      recordedAtUtc: new Date().toISOString(), node: process.version, sourceCommit: '091f4a131e5c0ecb0a31db51659adb8c327fd0d6',
      scope: 'P04 M01 core/auth/catalogue; role/error metadata checked as core units, not G11/booking integration.',
      results, httpRequestCount: requestLog.length, requests: requestLog,
      notRun: ['M02/M03 integration and full API checker', 'G11 handler integration', 'React/browser/E2E'],
    }, null, 2) + '\n');
    await writeFile(resolve(evidence, 'p04-requests.log'), requestLog.map(item => item.line).join('\n') + '\n');
    await writeFile(resolve(evidence, 'p04-cli-requests.log'), cliLog.join(''));
  }
});
