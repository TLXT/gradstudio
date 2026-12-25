'use strict';
// Written before the auth module exists: these tests must fail first.
//
// Interface they pin down (Nguyen and Tan use it in their routers):
//   src/middleware/auth.js   requireAuth            -> sets req.user = { id, role } from a verified Bearer JWT, else 401
//                            requireRole(...roles)  -> after requireAuth; other role -> 403
//   src/routes.js            an array of routers; the auth router (POST /auth/login, GET /auth/me) is one of them
// Contract: docs/api/01-auth.md ("PA04 - dinh dang token va phan quyen").
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-only-value-for-auth-tests';

const ACCOUNTS = {
  linh: ['customer-linh', 'Nguyễn Thùy Linh', 'customer'],
  customer2: ['customer-2', 'Khách hàng 2', 'customer'],
  thao: ['admin-thao', 'Thảo', 'admin'],
  mai: ['staff-mai', 'Mai', 'staff'],
  tuan: ['staff-tuan', 'Tuấn', 'staff'],
  staff3: ['staff-3', 'Nhân viên 3', 'staff'],
  superadmin: ['user-superadmin', 'Superadmin', 'superadmin'],
};

let helpers;
let db;
let app;

before(async () => {
  helpers = require('./helpers');
  db = require('../src/db');
  const { requireAuth, requireRole } = require('../src/middleware/auth');
  const routes = require('../src/routes');

  const sample = express.Router();
  sample.get('/_t/who', requireAuth, (req, res) => res.json({ user: req.user }));
  sample.get('/_t/admin-only', requireAuth, requireRole('admin'), (req, res) => res.json({ ok: true }));
  sample.get('/_t/staff-or-admin', requireAuth, requireRole('staff', 'admin'), (req, res) => res.json({ ok: true }));

  await helpers.resetDb();
  app = await helpers.startApp({ routers: [...routes, sample] });
});

after(async () => {
  if (app) await app.close();
  if (db) await db.close();
});

const login = (body) => helpers.api().post('/auth/login', body);
const verify = (token) => jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
const b64url = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64url');

function assertUnauthenticated(res, label) {
  assert.equal(res.status, 401, label);
  assert.deepEqual(
    res.body,
    {
      error: { code: 'UNAUTHENTICATED', message: 'Vui lòng đăng nhập.', fieldErrors: {} },
    },
    label,
  );
}

test('AUTH login: each of the 7 demo accounts gets a JWT and its own user; a wrong password does not', async () => {
  for (const [short, [id, name, role]] of Object.entries(ACCOUNTS)) {
    const res = await login({ email: `${short}@gradstudio.test`, password: `${short}-demo` });
    assert.equal(res.status, 200, short);
    assert.deepEqual(res.body.user, { id, name, email: `${short}@gradstudio.test`, role }, short);
    assert.equal(
      JSON.stringify(res.body).match(/password|hash|\$2[aby]\$/i),
      null,
      'no password or hash in the response',
    );

    const payload = verify(res.body.token);
    assert.equal(payload.sub, id);
    assert.equal(payload.role, role);
    assert.ok(payload.exp - payload.iat <= 24 * 3600, 'exp within 24 hours');

    const me = await helpers.api(res.body.token).get('/auth/me');
    assert.equal(me.status, 200);
    assert.deepEqual(me.body, { user: res.body.user });
  }

  const wrong = await login({ email: 'linh@gradstudio.test', password: 'not-the-demo-password' });
  assert.equal(wrong.status, 401);
  assert.equal(wrong.body.token, undefined);
});

test('AUTH login: e-mail is trimmed and case-insensitive; the password is not trimmed', async () => {
  const ok = await login({ email: '  LINH@GradStudio.TEST ', password: 'linh-demo' });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.user.id, 'customer-linh');

  const spaced = await login({ email: 'linh@gradstudio.test', password: ' linh-demo' });
  assert.equal(spaced.status, 401);
});

test('AUTH login: wrong password and unknown e-mail give the very same 401', async () => {
  const wrongPassword = await login({ email: 'linh@gradstudio.test', password: 'wrong-password' });
  const unknownEmail = await login({ email: 'nobody@gradstudio.test', password: 'wrong-password' });
  assert.equal(wrongPassword.status, 401);
  assert.deepEqual(wrongPassword.body, {
    error: { code: 'INVALID_CREDENTIALS', message: 'Email hoặc mật khẩu không đúng.', fieldErrors: {} },
  });
  assert.equal(unknownEmail.status, 401);
  assert.deepEqual(unknownEmail.body, wrongPassword.body);
});

test('AUTH login: bad bodies get 400 with a message per field, never 500', async () => {
  const empty = await login({});
  assert.equal(empty.status, 400);
  assert.equal(empty.body.error.code, 'VALIDATION_ERROR');
  assert.equal(empty.body.error.message, 'Dữ liệu không hợp lệ.');
  assert.deepEqual(empty.body.error.fieldErrors, {
    email: 'Vui lòng nhập email.',
    password: 'Vui lòng nhập mật khẩu.',
  });

  const badEmail = await login({ email: 'not-an-email', password: 'x' });
  assert.equal(badEmail.status, 400);
  assert.deepEqual(badEmail.body.error.fieldErrors, { email: 'Email không hợp lệ.' });

  const wrongTypes = await login({ email: 123, password: ['x'] });
  assert.equal(wrongTypes.status, 400);
  assert.deepEqual(wrongTypes.body.error.fieldErrors, {
    email: 'Email phải là chuỗi.',
    password: 'Mật khẩu phải là chuỗi.',
  });

  const tooLong = await login({ email: 'linh@gradstudio.test', password: 'x'.repeat(129) });
  assert.equal(tooLong.status, 400);
  assert.deepEqual(tooLong.body.error.fieldErrors, { password: 'Mật khẩu không được vượt quá 128 ký tự.' });

  const notObject = await login(['linh@gradstudio.test']);
  assert.equal(notObject.status, 400);
  assert.deepEqual(notObject.body.error.fieldErrors, { body: 'Body phải là object JSON.' });

  const broken = await fetch(`${app.baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: '{"email": ',
  });
  assert.equal(broken.status, 400);
  assert.equal((await broken.json()).error.code, 'INVALID_JSON');

  const notJson = await fetch(`${app.baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'text/plain' },
    body: 'email=linh',
  });
  assert.equal(notJson.status, 415);
});

test('AUTH login: the role comes from the account, never from the request body', async () => {
  const honest = await login({ email: 'linh@gradstudio.test', password: 'linh-demo' });
  assert.equal(honest.status, 200);
  assert.equal(verify(honest.body.token).role, 'customer');

  for (const extra of [{ role: 'admin' }, { userId: 'admin-thao' }]) {
    const res = await login({ email: 'linh@gradstudio.test', password: 'linh-demo', ...extra });
    assert.equal(res.status, 400);
    assert.equal(res.body.error.code, 'VALIDATION_ERROR');
    assert.equal(res.body.error.fieldErrors[Object.keys(extra)[0]], 'Trường không được hỗ trợ.');
    assert.equal(res.body.token, undefined);
  }
});

test('AUTH login and me: other methods get 405 with Allow', async () => {
  const getLogin = await helpers.api().get('/auth/login');
  assert.equal(getLogin.status, 405);
  assert.equal(getLogin.headers.get('allow'), 'POST');

  const postMe = await helpers.api(helpers.tokenFor('linh')).post('/auth/me', {});
  assert.equal(postMe.status, 405);
  assert.equal(postMe.headers.get('allow'), 'GET');
});

test('AUTH me: a valid token returns that user; a query that tries to read someone else is refused', async () => {
  const ok = await helpers.api(helpers.tokenFor('thao')).get('/auth/me');
  assert.equal(ok.status, 200);
  assert.deepEqual(ok.body, { user: { id: 'admin-thao', name: 'Thảo', email: 'thao@gradstudio.test', role: 'admin' } });

  const other = await helpers.api(helpers.tokenFor('linh')).get('/auth/me?userId=admin-thao');
  assert.equal(other.status, 400);
  assert.equal(other.body.error.code, 'VALIDATION_ERROR');
  assert.equal(other.body.error.fieldErrors.userId, 'Trường không được hỗ trợ.');
});

test('AUTH me: no token, malformed header, other secret, alg none, expired, edited payload and a deleted user all get 401', async () => {
  const good = helpers.tokenFor('linh');
  assert.equal((await helpers.api(good).get('/auth/me')).status, 200);

  assertUnauthenticated(await helpers.api().get('/auth/me'), 'no token');

  const raw = (authorization) =>
    fetch(`${app.baseUrl}/api/auth/me`, { headers: { authorization } }).then(async (r) => ({
      status: r.status,
      body: await r.json(),
    }));
  assertUnauthenticated(await raw(`Basic ${good}`), 'wrong scheme');
  assertUnauthenticated(await raw('Bearer'), 'no token after Bearer');
  assertUnauthenticated(await raw(`Bearer ${good} extra`), 'two tokens');
  assertUnauthenticated(await raw('Bearer not.a.jwt'), 'garbage');

  assertUnauthenticated(
    await helpers.api(helpers.tokenFor('linh', { secret: 'another-secret' })).get('/auth/me'),
    'other secret',
  );
  assertUnauthenticated(await helpers.api(helpers.tokenFor('linh', { expiresIn: -60 })).get('/auth/me'), 'expired');

  const now = Math.floor(Date.now() / 1000);
  const noneToken = `${b64url({ alg: 'none', typ: 'JWT' })}.${b64url({ sub: 'admin-thao', role: 'admin', iat: now, exp: now + 3600 })}.`;
  assertUnauthenticated(await helpers.api(noneToken).get('/auth/me'), 'alg none');

  const [header, , signature] = good.split('.');
  const edited = `${header}.${b64url({ sub: 'admin-thao', role: 'admin', iat: now, exp: now + 3600 })}.${signature}`;
  assertUnauthenticated(await helpers.api(edited).get('/auth/me'), 'edited payload, old signature');

  const ghost = jwt.sign({ sub: 'user-deleted', role: 'admin' }, process.env.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: '1h',
  });
  assertUnauthenticated(await helpers.api(ghost).get('/auth/me'), 'user no longer exists');
});

test('AUTH requireAuth sets req.user from the token only; requireRole allows the listed roles and refuses the rest with 403', async () => {
  const who = await helpers.api(helpers.tokenFor('mai')).get('/_t/who');
  assert.equal(who.status, 200);
  assert.deepEqual(who.body.user, { id: 'staff-mai', role: 'staff' });

  const forbidden = {
    error: { code: 'FORBIDDEN', message: 'Bạn không có quyền thực hiện thao tác này.', fieldErrors: {} },
  };
  assert.equal((await helpers.api(helpers.tokenFor('thao')).get('/_t/admin-only')).status, 200);
  for (const name of ['linh', 'mai', 'superadmin']) {
    const res = await helpers.api(helpers.tokenFor(name)).get('/_t/admin-only');
    assert.equal(res.status, 403, name);
    assert.deepEqual(res.body, forbidden, name);
  }
  assertUnauthenticated(await helpers.api().get('/_t/admin-only'), 'no login is 401, not 403');

  for (const name of ['mai', 'thao']) {
    assert.equal((await helpers.api(helpers.tokenFor(name)).get('/_t/staff-or-admin')).status, 200, name);
  }
  assert.equal((await helpers.api(helpers.tokenFor('linh')).get('/_t/staff-or-admin')).status, 403);

  // a body or query cannot raise the role
  const sneaky = await helpers.api(helpers.tokenFor('linh')).get('/_t/admin-only?role=admin');
  assert.equal(sneaky.status, 403);
});
