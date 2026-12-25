'use strict';
// S2: no secret in code or in git.
//   - the server stops without a usable JWT_SECRET (an empty or blank one counts as missing);
//   - no "|| 'fallback'" for a secret and no secret written as a literal in server/src/;
//   - .env.example lists every variable the server reads, with placeholders only;
//   - .gitignore blocks .env, marking.env and uploads/, and none of them is tracked;
//   - the whole git history (git log -p --all) has no .env/marking.env/upload file, no connection
//     string with a real password, no JWT or private key.
// The first test of this topic, "S2 server refuses to start without JWT_SECRET", is in boot.test.js.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const SERVER_DIR = path.join(__dirname, '..');
const SRC = path.join(SERVER_DIR, 'src');
const REPO = path.join(SERVER_DIR, '..');

const git = (args) => spawnSync('git', args, { cwd: REPO, encoding: 'utf8', maxBuffer: 1024 * 1024 * 512 });
// The marking image (node:22-slim) has no git. Only a missing program counts, not a failing command.
const hasGit = () => git(['--version']).error?.code !== 'ENOENT';
const NO_GIT = 'git is not installed: tracked files and history were not scanned';

function jsFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) return jsFiles(full);
    return e.name.endsWith('.js') ? [full] : [];
  });
}

// ---- startup ---------------------------------------------------------------------------

test('S2 an empty or blank JWT_SECRET stops the server just like a missing one; a real one lets it load', () => {
  const run = (secret) =>
    spawnSync(process.execPath, ['-e', "require('./src/config/env.js'); console.log('LOADED')"], {
      cwd: SERVER_DIR,
      env: { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, JWT_SECRET: secret },
      encoding: 'utf8',
    });
  const good = run('test-only-value-for-s2-test');
  assert.equal(good.status, 0, good.stderr);
  assert.match(good.stdout, /LOADED/);
  for (const secret of ['', '   ']) {
    const bad = run(secret);
    assert.notEqual(bad.status, 0, `JWT_SECRET=${JSON.stringify(secret)} must stop the process`);
    assert.doesNotMatch(bad.stdout, /LOADED/);
    assert.match(bad.stderr, /JWT_SECRET/);
  }
});

// ---- source scan -----------------------------------------------------------------------

// Reports: a secret-like name followed by || or ?? (a fallback value), and a string literal given
// as the key of jwt.sign / jwt.verify.
function findSecretsInCode(source, file) {
  const problems = [];
  const lines = source.split('\n');
  lines.forEach((text, i) => {
    const at = `${file}:${i + 1}`;
    // A fallback is a default for the environment variable, or a secret-named value followed by || 'text'.
    const NAME = '(?:SECRET|PASS(?:WORD)?|API_?KEY|TOKEN|_KEY)';
    if (
      new RegExp(`process\\.env\\.\\w*${NAME}\\w*\\s*(?:\\|\\||\\?\\?)`, 'i').test(text) ||
      new RegExp(`\\w*${NAME}\\w*\\s*(?:\\|\\||\\?\\?)\\s*['"\`\\d]`, 'i').test(text)
    ) {
      problems.push(`${at} fallback value for a secret`);
    }
    if (/(?:secret|password|apikey|api_key|private_?key)\w*\s*[:=]\s*(['"`])[^'"`\s]{4,}\1/i.test(text)) {
      problems.push(`${at} secret written as a literal`);
    }
    if (/jwt\.(?:sign|verify)\([^;]*,\s*(['"`])[^'"`]+\1\s*[,)]/.test(text))
      problems.push(`${at} literal key given to jwt`);
  });
  return problems;
}

test('S2 scan: server/src/ has no fallback for a secret and no secret written as a literal', () => {
  const files = jsFiles(SRC);
  assert.ok(files.length >= 8);
  const problems = files.flatMap((f) => findSecretsInCode(fs.readFileSync(f, 'utf8'), path.relative(SRC, f)));
  assert.deepEqual(problems, []);
  // process.env is read in one module only, so the check above has one place to look at.
  const readers = files
    .filter((f) => /process\.env/.test(fs.readFileSync(f, 'utf8')))
    .map((f) => path.relative(SRC, f).replace(/\\/g, '/'));
  assert.deepEqual(readers, ['config/env.js']);
});

test('S2 scan: the scanner itself catches bad code and accepts good code', () => {
  const bad = [
    "const s = process.env.JWT_SECRET || 'secret';",
    "const s = process.env.JWT_SECRET ?? 'dev';",
    "jwt.sign({ sub: 1 }, 'my-key', { expiresIn: '1h' });",
    "jwt.verify(token, 'my-key');",
    "const password = 'hunter2-real';",
    "const SMTP_PASS = process.env.SMTP_PASS || 'abc';",
    "const key = config.jwtSecret || 'dev-secret';",
  ];
  for (const code of bad) assert.ok(findSecretsInCode(code, 'x.js').length >= 1, `must flag: ${code}`);
  const good = [
    'const s = process.env.JWT_SECRET;',
    'jwt.sign({ sub: id }, config.jwtSecret, { algorithm: "HS256" });',
    'const password = req.body.password;',
    "databaseUrl: process.env.DATABASE_URL || '',",
    "if (!jwtSecret || jwtSecret.trim() === '') {",
  ];
  for (const code of good) assert.deepEqual(findSecretsInCode(code, 'x.js'), [], `must accept: ${code}`);
});

// ---- .env.example and .gitignore -------------------------------------------------------

function parseEnvFile(file) {
  const out = {};
  for (const raw of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const line = raw.trim();
    if (line === '' || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    out[line.slice(0, eq)] = line.slice(eq + 1);
  }
  return out;
}

test('S2 .env.example lists every variable the server reads, and holds placeholders only', () => {
  const example = parseEnvFile(path.join(SERVER_DIR, '.env.example'));
  const read = new Set();
  for (const f of jsFiles(SRC)) {
    for (const m of fs.readFileSync(f, 'utf8').matchAll(/process\.env\.([A-Z][A-Z0-9_]*)/g)) read.add(m[1]);
  }
  assert.ok(read.has('JWT_SECRET') && read.has('DATABASE_URL'));
  const missing = [...read].filter((name) => !(name in example));
  assert.deepEqual(missing, [], 'variables read by the server but missing from .env.example');

  const placeholder = /^(?:|replace[-\w]*|[^@]*:\/\/USER:PASSWORD@[^@]*)$/i;
  for (const name of Object.keys(example).filter((n) => /SECRET|PASS|KEY|TOKEN|DATABASE_URL/.test(n))) {
    assert.match(example[name], placeholder, `${name} in .env.example must be empty or a placeholder`);
  }
});

test('S2 .gitignore blocks .env, marking.env and uploads/, and none of them is tracked', (t) => {
  if (!hasGit()) {
    const rules = fs.readFileSync(path.join(REPO, '.gitignore'), 'utf8').split(/\r?\n/);
    for (const rule of ['.env', 'marking.env', 'uploads/'])
      assert.ok(rules.includes(rule), `${rule} must be in .gitignore`);
    t.diagnostic(NO_GIT);
    return;
  }
  const blocked = [
    '.env',
    'server/.env',
    'marking.env',
    'server/marking.env',
    'server/uploads/photo.jpg',
    'uploads/photo.jpg',
  ];
  for (const p of blocked) {
    const res = git(['check-ignore', '-q', p]);
    assert.equal(res.status, 0, `${p} must be ignored by git`);
  }
  assert.notEqual(git(['check-ignore', '-q', 'server/.env.example']).status, 0, '.env.example must stay tracked');
  const tracked = git(['ls-files'])
    .stdout.split('\n')
    .filter((f) => /(^|\/)(?:\.env|marking\.env)$|(^|\/)uploads\//.test(f));
  assert.deepEqual(tracked, []);
});

// ---- git history -----------------------------------------------------------------------

// Connection strings found in history are allowed only when the password is a placeholder, the
// address is a port that nothing listens on (127.0.0.1:1, used by boot.test.js to start without a DB),
// or it is a loopback address with a user name and no password (the isolated test runners).
const SAFE_URL =
  /^postgres(?:ql)?:\/\/(?:USER:PASSWORD@|[^@]*@127\.0\.0\.1:1\/|[^:@/?]+@(?:127\.0\.0\.1|localhost)[:/][^?]*$)/;

test('S2 history: git log -p --all has no secret file, connection string with a password, JWT or private key', (t) => {
  if (!hasGit()) {
    t.diagnostic(NO_GIT);
    return;
  }
  const names = git(['log', '--all', '--name-only', '--pretty=format:']);
  assert.equal(names.status, 0, names.stderr);
  const files = [...new Set(names.stdout.split('\n').filter(Boolean))];
  assert.ok(files.length > 10, 'the history must be readable');
  const secretFiles = files.filter((f) => /(^|\/)(?:\.env|marking\.env)$|\.env\.local$|(^|\/)uploads\//.test(f));
  assert.deepEqual(secretFiles, [], 'a secret file was committed at some point');

  const log = git(['log', '-p', '--all']);
  assert.equal(log.status, 0, log.stderr);
  const added = log.stdout.split('\n').filter((l) => l.startsWith('+') && !l.startsWith('+++'));

  const urls = added.flatMap((l) => l.match(/postgres(?:ql)?:\/\/[^\s"'`)<>]+/g) || []);
  const unsafe = urls.filter((u) => !SAFE_URL.test(u));
  assert.deepEqual(unsafe, [], 'connection string with a password in history');

  const jwts = added.filter((l) => /eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{5,}/.test(l));
  assert.deepEqual(jwts, [], 'a JWT was committed');
  const keys = added.filter((l) => /-----BEGIN [A-Z ]*PRIVATE KEY-----/.test(l));
  assert.deepEqual(keys, [], 'a private key was committed');
  const assigned = added.filter((l) => /^\+\s*JWT_SECRET\s*=\s*(?!replace-with-a-long-random-string\s*$)\S+/.test(l));
  assert.deepEqual(assigned, [], 'JWT_SECRET given a value in history');
});
