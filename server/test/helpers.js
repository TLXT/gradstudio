'use strict';
// Shared helpers for every test file in server/test (see helpers.test.js for the contract).
const jwt = require('jsonwebtoken');
const config = require('../src/config/env');
const db = require('../src/db');
const { createApp } = require('../src/app');

// The demo accounts of docs/api/01-auth.md: name -> [user id, role].
const ACCOUNTS = {
  linh: ['customer-linh', 'customer'],
  customer2: ['customer-2', 'customer'],
  thao: ['admin-thao', 'admin'],
  mai: ['staff-mai', 'staff'],
  tuan: ['staff-tuan', 'staff'],
  staff3: ['staff-3', 'staff'],
  superadmin: ['user-superadmin', 'superadmin'],
};

const running = []; // apps started by startApp, newest last; api() talks to the newest

async function startApp({ routers } = {}) {
  const app = routers === undefined ? createApp() : createApp({ routers });
  const server = await new Promise((resolve, reject) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
    s.once('error', reject);
  });
  const handle = {
    baseUrl: `http://127.0.0.1:${server.address().port}`,
    async close() {
      const i = running.indexOf(handle);
      if (i !== -1) running.splice(i, 1);
      server.closeAllConnections();
      await new Promise((resolve) => server.close(resolve));
    },
  };
  running.push(handle);
  return handle;
}

function tokenFor(name, { secret = config.jwtSecret, expiresIn = '1h' } = {}) {
  const account = ACCOUNTS[name];
  if (!account) throw new Error(`tokenFor: no demo account called "${name}"`);
  const [sub, role] = account;
  return jwt.sign({ sub, role }, secret, { algorithm: 'HS256', expiresIn });
}

function api(token) {
  async function call(method, path, body) {
    const app = running[running.length - 1];
    if (!app) throw new Error('api(): no app is running. Call startApp() first.');
    const headers = {};
    if (token) headers.authorization = `Bearer ${token}`;
    const init = { method, headers };
    if (body !== undefined) {
      headers['content-type'] = 'application/json';
      init.body = JSON.stringify(body);
    }
    const res = await fetch(`${app.baseUrl}/api${path}`, init);
    const text = await res.text();
    let parsed = null;
    if (text !== '') {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = text;
      }
    }
    return { status: res.status, headers: res.headers, body: parsed };
  }
  return {
    get: (path) => call('GET', path),
    post: (path, body) => call('POST', path, body),
    put: (path, body) => call('PUT', path, body),
    patch: (path, body) => call('PATCH', path, body),
    delete: (path, body) => call('DELETE', path, body),
  };
}

// Tests drop every table, so they only run against a disposable database on this machine:
// host localhost, 127.0.0.1 or [::1] and a database name ending in _test.
const LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]'];

function assertDisposableDb(databaseUrl = config.databaseUrl) {
  let url = null;
  try {
    url = new URL(databaseUrl);
  } catch {
    // reported below, without printing the value: it may hold a password
  }
  // "?host=" would override the host of the URL, so it is refused too
  const ok = url !== null && LOCAL_HOSTS.includes(url.hostname) && url.pathname.endsWith('_test')
    && !url.searchParams.has('host');
  if (!ok) {
    throw new Error('Tests delete all data, so DATABASE_URL must point to a local database (localhost, '
      + '127.0.0.1 or [::1]) whose name ends in _test. Set DATABASE_URL in server/.env to your '
      + 'gradstudio_test database (see server/.env.example).');
  }
}

// Empties the database (drops every table), then seeds it unless { seed: false }.
async function resetDb({ seed = true } = {}) {
  assertDisposableDb();
  await db.query('DROP SCHEMA IF EXISTS public CASCADE');
  await db.query('CREATE SCHEMA public');
  if (seed) {
    const { seedAll } = require('../src/seed');
    await seedAll();
  }
}

module.exports = { startApp, api, tokenFor, resetDb, assertDisposableDb };
