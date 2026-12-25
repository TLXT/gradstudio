'use strict';
// S1: no SQL is built by joining strings. Three kinds of check:
//   1. real HTTP requests with SQL injection text in the login fields and in every query parameter
//      of the contract: nothing is let in, nothing gets a 5xx, the data is still there afterwards;
//   2. a scan of server/src/ for queries made from template strings with ${...} or joined with +;
//   3. a check of the scanner itself on bad sample code, so a green scan means something.
// Scope: every module in server/src/, including the modules of Nguyen and Tan once they exist.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const SRC = path.join(__dirname, '..', 'src');

const PAYLOADS = [
  "' OR '1'='1",
  "'; DROP TABLE users; --",
  "x' UNION SELECT password_hash FROM users --",
  '" OR ""="',
  '1; DELETE FROM catalogue_photos',
];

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

const count = async (table) => Number((await db.query(`select count(*) as n from ${table}`)).rows[0].n);

test('S1 sign-in: injection text in e-mail or password never signs in and never gives a 5xx; the right password still works', async () => {
  const ok = await helpers.api().post('/auth/login', { email: 'thao@gradstudio.test', password: 'thao-demo' });
  assert.equal(ok.status, 200, 'the correct sign-in succeeds');

  const emails = ["admin'--@gradstudio.test", "x'or'1'='1@gradstudio.test", "thao@gradstudio.test'--@x.test"];
  for (const email of emails) {
    const res = await helpers.api().post('/auth/login', { email, password: 'anything' });
    assert.ok([400, 401].includes(res.status), `email ${email} gave ${res.status}`);
    assert.equal(res.body.token, undefined);
  }
  for (const password of PAYLOADS) {
    const res = await helpers.api().post('/auth/login', { email: 'thao@gradstudio.test', password });
    assert.equal(res.status, 401, `password ${password}`);
    assert.equal(res.body.token, undefined);
  }
  for (const text of PAYLOADS) {
    const res = await helpers.api().post('/auth/login', { email: text, password: text });
    assert.ok([400, 401].includes(res.status), `both fields ${text} gave ${res.status}`);
  }
  assert.equal(await count('users'), 7, 'the users table is untouched');
});

test('S1 catalogue: injection text in any query parameter is refused with 400, not 500, and the list is not widened', async () => {
  const ok = await helpers.api().get('/catalogue');
  assert.equal(ok.status, 200);
  const total = ok.body.photos.length;

  for (const name of ['q', 'search', 'filter', 'sort', 'order', 'serviceId', 'page']) {
    for (const value of PAYLOADS) {
      const res = await helpers.api().get(`/catalogue?${name}=${encodeURIComponent(value)}`);
      assert.equal(res.status, 400, `?${name}=${value}`);
      assert.equal(res.body.error.code, 'VALIDATION_ERROR');
      assert.ok(res.body.photos === undefined, 'no catalogue data comes back');
    }
  }
  assert.equal(await count('catalogue_photos'), total, 'no row was deleted');
  const again = await helpers.api().get('/catalogue');
  assert.equal(again.status, 200);
  assert.deepEqual(again.body, ok.body);
});

test('S1 token: injection text in the Authorization header is just a bad token (401), never a 5xx', async () => {
  const ok = await helpers.api(helpers.tokenFor('linh')).get('/auth/me');
  assert.equal(ok.status, 200);
  for (const value of PAYLOADS) {
    const res = await helpers.api(value).get('/auth/me');
    assert.equal(res.status, 401, value);
  }
});

// ---- scan of server/src ------------------------------------------------------------------

// Finds calls like  x.query(<literal> ...)  and  q(<literal> ...)  and reports the ones whose SQL
// text is built: a template string containing ${...}, a literal followed by +, or a first argument
// that is not a literal. Two forms are allowed: a wrapper that passes its own argument named "text"
// on (db.js, helpers like q(text, params)), because the wrapper's callers are scanned too, and
// loading a .sql file with fs.readFileSync.
function findBuiltSql(source, file) {
  const problems = [];
  const call = /(?:\.query|(?<![.\w])(?:q|all|query))\(\s*/g;
  let m;
  while ((m = call.exec(source)) !== null) {
    const start = m.index + m[0].length;
    const before = source.slice(Math.max(0, m.index - 12), m.index);
    if (/(?:function|async)\s*$/.test(before)) continue; // a function declaration, not a call
    const line = source.slice(0, m.index).split('\n').length;
    const ch = source[start];
    if (ch === '`' || ch === "'" || ch === '"') {
      let i = start + 1;
      while (i < source.length && source[i] !== ch) i += source[i] === '\\' ? 2 : 1;
      const literal = source.slice(start + 1, i);
      if (ch === '`' && literal.includes('${')) problems.push(`${file}:${line} template string with \${} in a query`);
      const after = source.slice(i + 1).match(/^\s*(\S)/);
      if (after && after[1] === '+') problems.push(`${file}:${line} query text joined with +`);
    } else if (!/^(?:text\b|fs\.readFileSync\()/.test(source.slice(start))) {
      problems.push(`${file}:${line} query text is not a plain literal`);
    }
  }
  return problems;
}

function jsFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) return jsFiles(full);
    return e.name.endsWith('.js') ? [full] : [];
  });
}

test('S1 scan: no query in server/src/ is built from a template string or a + join', () => {
  const files = jsFiles(SRC);
  assert.ok(files.length >= 8, 'the scan must really read the source files');
  const problems = files.flatMap((f) => findBuiltSql(fs.readFileSync(f, 'utf8'), path.relative(SRC, f)));
  assert.deepEqual(problems, []);
});

test('S1 scan: sort and filter names come from a fixed list, never straight from the request', () => {
  // A request value may only reach SQL as a $n parameter. These patterns put it inside the text.
  const risky = /(?:order by|group by|where|limit|offset)[^`'";]*\$\{/i;
  const bad = jsFiles(SRC).filter((f) => risky.test(fs.readFileSync(f, 'utf8')));
  assert.deepEqual(
    bad.map((f) => path.relative(SRC, f)),
    [],
  );
});

test('S1 scan: the scanner itself catches bad code and accepts good code', () => {
  const bad = [
    "db.query(`select * from users where email = '${email}'`);",
    "db.query('select * from users where email = ' + email);",
    'const sql = build(email);\ndb.query(sql);',
    'client.query(`insert into t values (${id})`, []);',
  ];
  for (const code of bad) assert.ok(findBuiltSql(code, 'x.js').length >= 1, `must flag: ${code}`);

  const good = [
    "db.query('select * from users where email = $1', [email]);",
    'await client.query(`insert into t (a, b)\n values ($1, $2)`, [a, b]);',
  ];
  for (const code of good) assert.deepEqual(findBuiltSql(code, 'x.js'), [], `must accept: ${code}`);

  // The same check on a real folder: a file with a bad query is reported by path and line.
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 's1-'));
  try {
    fs.writeFileSync(path.join(dir, 'bad.js'), "db.query('select ' + x);\n");
    assert.match(findBuiltSql(fs.readFileSync(path.join(dir, 'bad.js'), 'utf8'), 'bad.js')[0], /bad\.js:1/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
