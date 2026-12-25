'use strict';
// S3: CORS is not open to everybody. Contract: docs/api/README.md, section "CORS (PA#4, server Express)".
// Written before the CORS middleware exists: the allowed-origin tests must fail first.
//   - an origin listed in CORS_ORIGIN is answered with exactly that origin (never "*") and Vary: Origin;
//   - Origin: http://attacker.example (and look-alikes, and "null") get no Access-Control-* header;
//   - preflight (OPTIONS) from an allowed origin gets 204 and the allowed methods/headers;
//   - with CORS_ORIGIN empty nobody gets a CORS header;
//   - server/src/ has no bare cors() and no "*" origin.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

// Set before ./helpers loads the config, which reads the environment once.
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-only-value-for-cors-tests';
process.env.CORS_ORIGIN = 'http://localhost:4173, https://studio.example';
const ALLOWED = ['http://localhost:4173', 'https://studio.example'];
const ATTACKER = [
  'http://attacker.example',
  'null',
  'http://localhost:4173.attacker.example',
  'http://localhost:4174',
  'https://localhost:4173',
  'http://LOCALHOST:4173',
  'http://localhost:4173/',
];

const SERVER_DIR = path.join(__dirname, '..');
const SRC = path.join(SERVER_DIR, 'src');

let helpers;
let db;
let app;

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

const request = (method, p, headers = {}) => fetch(`${app.baseUrl}/api${p}`, { method, headers });
const corsHeaders = (res) => [...res.headers.keys()].filter((h) => h.startsWith('access-control-'));

test('S3 an allowed origin gets exactly its own origin back, with Vary: Origin, and never "*"', async () => {
  const plain = await request('GET', '/catalogue');
  assert.equal(plain.status, 200, 'the endpoint answers a request without Origin');
  assert.deepEqual(corsHeaders(plain), [], 'no Origin, no CORS header');

  for (const origin of ALLOWED) {
    const res = await request('GET', '/catalogue', { origin });
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('access-control-allow-origin'), origin);
    assert.match(res.headers.get('vary') || '', /\bOrigin\b/i);
    assert.equal(res.headers.get('access-control-allow-credentials'), null);
    assert.notEqual(res.headers.get('access-control-allow-origin'), '*');
  }
  // Error answers carry the header too, so the front end can read the reason.
  const unauthorized = await request('GET', '/auth/me', { origin: ALLOWED[0] });
  assert.equal(unauthorized.status, 401);
  assert.equal(unauthorized.headers.get('access-control-allow-origin'), ALLOWED[0]);
});

test('S3 Origin: http://attacker.example and look-alikes get no Access-Control header; the request itself is unchanged', async () => {
  const ok = await request('GET', '/catalogue', { origin: ALLOWED[0] });
  assert.equal(ok.status, 200);
  assert.equal(ok.headers.get('access-control-allow-origin'), ALLOWED[0], 'an allowed origin is let in');

  for (const origin of ATTACKER) {
    const res = await request('GET', '/catalogue', { origin });
    assert.equal(res.status, 200, origin);
    assert.deepEqual(corsHeaders(res), [], `${origin} must get no Access-Control-* header`);
    const err = await request('GET', '/auth/me', { origin });
    assert.equal(err.status, 401);
    assert.deepEqual(corsHeaders(err), [], `${origin} on an error answer`);
  }
});

test('S3 preflight from an allowed origin: 204 with the allowed methods and headers', async () => {
  const res = await request('OPTIONS', '/catalogue', {
    origin: ALLOWED[0],
    'access-control-request-method': 'POST',
    'access-control-request-headers': 'authorization,content-type',
  });
  assert.equal(res.status, 204);
  assert.equal(await res.text(), '');
  assert.equal(res.headers.get('access-control-allow-origin'), ALLOWED[0]);
  const methods = res.headers.get('access-control-allow-methods') || '';
  for (const m of ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']) assert.match(methods, new RegExp(`\\b${m}\\b`));
  const headers = (res.headers.get('access-control-allow-headers') || '').toLowerCase();
  assert.match(headers, /authorization/);
  assert.match(headers, /content-type/);
  assert.equal(res.headers.get('access-control-max-age'), '600');
  assert.notEqual(res.headers.get('access-control-allow-origin'), '*');
});

test('S3 preflight from another origin gets no Access-Control header', async () => {
  const ok = await request('OPTIONS', '/auth/login', {
    origin: ALLOWED[1],
    'access-control-request-method': 'POST',
  });
  assert.equal(ok.status, 204, 'the same preflight from an allowed origin is answered');

  for (const origin of ATTACKER) {
    const res = await request('OPTIONS', '/auth/login', { origin, 'access-control-request-method': 'POST' });
    assert.deepEqual(corsHeaders(res), [], `${origin} preflight`);
    assert.notEqual(res.status, 204, `${origin} preflight must not be approved`);
  }
});

test('S3 with CORS_ORIGIN empty or missing, no origin gets a CORS header (a listed origin works only when configured)', () => {
  const script = `
    const { createApp } = require('./src/app');
    const s = createApp().listen(0, '127.0.0.1', async () => {
      const url = 'http://127.0.0.1:' + s.address().port + '/api/auth/me';
      const out = {};
      for (const origin of ['http://localhost:4173', 'http://attacker.example']) {
        const r = await fetch(url, { headers: { origin } });
        out[origin] = { status: r.status, cors: [...r.headers.keys()].filter((h) => h.startsWith('access-control-')) };
      }
      console.log(JSON.stringify(out));
      s.closeAllConnections();
      s.close();
    });`;
  const run = (corsOrigin) => {
    const env = { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, JWT_SECRET: 'x-test-secret-value' };
    if (corsOrigin !== undefined) env.CORS_ORIGIN = corsOrigin;
    return spawnSync(process.execPath, ['-e', script], { cwd: SERVER_DIR, env, encoding: 'utf8' });
  };
  const configured = run('http://localhost:4173');
  assert.equal(configured.status, 0, configured.stderr);
  const withOrigin = JSON.parse(configured.stdout);
  assert.deepEqual(
    withOrigin['http://localhost:4173'].cors.includes('access-control-allow-origin'),
    true,
    'a configured origin is answered',
  );
  assert.deepEqual(withOrigin['http://attacker.example'].cors, []);

  for (const value of [undefined, '', '   ']) {
    const res = run(value);
    assert.equal(res.status, 0, res.stderr);
    const out = JSON.parse(res.stdout);
    for (const origin of Object.keys(out)) {
      assert.equal(out[origin].status, 401);
      assert.deepEqual(out[origin].cors, [], `CORS_ORIGIN=${JSON.stringify(value)} and ${origin}`);
    }
  }
});

// ---- source scan -----------------------------------------------------------------------

function findOpenCors(source, file) {
  const problems = [];
  source.split('\n').forEach((text, i) => {
    const at = `${file}:${i + 1}`;
    if (/\bcors\(\s*\)/.test(text)) problems.push(`${at} cors() with no options is open to every origin`);
    if (/allow-origin['"]?\s*[,:]\s*['"`]\*['"`]/i.test(text))
      problems.push(`${at} Access-Control-Allow-Origin set to *`);
    if (/origin\s*:\s*(?:true|['"`]\*['"`])/.test(text)) problems.push(`${at} origin option allows everybody`);
    if (/allow-origin['"]?\s*[,:]\s*req\.(?:get\(['"]origin['"]\)|headers\.origin)/i.test(text)) {
      problems.push(`${at} the request Origin is copied into Access-Control-Allow-Origin`);
    }
  });
  return problems;
}

function jsFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) return jsFiles(full);
    return e.name.endsWith('.js') ? [full] : [];
  });
}

test('S3 scan: server/src/ has no bare cors(), no "*" origin and no echoed Origin', () => {
  const files = jsFiles(SRC);
  assert.ok(files.length >= 8);
  assert.deepEqual(
    files.flatMap((f) => findOpenCors(fs.readFileSync(f, 'utf8'), path.relative(SRC, f))),
    [],
  );
  assert.ok(
    files.some((f) => /access-control-allow-origin/i.test(fs.readFileSync(f, 'utf8'))),
    'the CORS middleware must exist in server/src/ (it reads CORS_ORIGIN from config)',
  );
});

test('S3 scan: the scanner itself catches open CORS and accepts a closed one', () => {
  const bad = [
    'app.use(cors());',
    "res.set('Access-Control-Allow-Origin', '*');",
    'app.use(cors({ origin: true }));',
    "res.setHeader('Access-Control-Allow-Origin', req.headers.origin);",
    "res.header('access-control-allow-origin', req.get('origin'));",
  ];
  for (const code of bad) assert.ok(findOpenCors(code, 'x.js').length >= 1, `must flag: ${code}`);
  const good = ["res.set('Access-Control-Allow-Origin', origin);", 'app.use(cors({ origin: config.corsOrigins }));'];
  for (const code of good) assert.deepEqual(findOpenCors(code, 'x.js'), [], `must accept: ${code}`);
});
