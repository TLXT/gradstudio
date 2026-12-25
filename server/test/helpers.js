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

// Tests drop every table. Our own database (this machine, name ending in _test) may always be emptied.
// The marking machine hands `npm test` an empty database of its own, on another host and under its own
// name, so any other database is accepted only if it has no tables yet; it is then marked as disposable
// (a schema outside public), so the next test file is allowed too. Cloud databases are never touched.
const LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]'];
const CLOUD_HOSTS =
  /(^|\.)(supabase\.(co|com)|neon\.tech|amazonaws\.com|azure\.com|render\.com|rlwy\.net|railway\.app|aivencloud\.com|elephantsql\.com)\.?$/i;
const MARKER = 'gradstudio_disposable';
// Never prints the value: it may hold a password.
const REFUSED =
  'Tests delete all data, so DATABASE_URL must point to a disposable PostgreSQL database: ' +
  'a local one whose name ends in _test, or an empty one that is not a cloud database (see server/.env.example).';

function parseUrl(databaseUrl) {
  try {
    return new URL(databaseUrl);
  } catch {
    return null;
  }
}

// The check on the address alone.
function assertDisposableDb(databaseUrl = config.databaseUrl) {
  const url = parseUrl(databaseUrl);
  // "?host=" would override the host of the URL, so it is refused too
  if (url === null || url.hostname === '' || CLOUD_HOSTS.test(url.hostname) || url.searchParams.has('host')) {
    throw new Error(REFUSED);
  }
}

// The check on what is in it.
function mayEmptyDb(databaseUrl, { hasTables, marked }) {
  assertDisposableDb(databaseUrl);
  const url = parseUrl(databaseUrl);
  const ownTestDb = LOCAL_HOSTS.includes(url.hostname) && url.pathname.endsWith('_test');
  return ownTestDb || marked || !hasTables;
}

// Empties the database (drops every table), then seeds it unless { seed: false }.
async function resetDb({ seed = true } = {}) {
  assertDisposableDb();
  const {
    rows: [found],
  } = await db.query(
    `select to_regnamespace($1) is not null as marked,
       exists(select 1 from information_schema.tables
               where table_schema not in ('pg_catalog', 'information_schema')) as "hasTables"`,
    [MARKER],
  );
  if (!mayEmptyDb(config.databaseUrl, found)) throw new Error(REFUSED);
  await db.query('CREATE SCHEMA IF NOT EXISTS gradstudio_disposable');
  await db.query('DROP SCHEMA IF EXISTS public CASCADE');
  await db.query('CREATE SCHEMA public');
  if (seed) {
    const { seedAll } = require('../src/seed');
    await seedAll();
  }
}

module.exports = { startApp, api, tokenFor, resetDb, assertDisposableDb, mayEmptyDb };
