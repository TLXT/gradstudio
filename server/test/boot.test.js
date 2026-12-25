'use strict';
// Written before src/server.js exists: these tests must fail first.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const net = require('node:net');
const path = require('node:path');

const SERVER = path.join(__dirname, '..', 'src', 'server.js');
const DB = 'postgres://nobody:nothing@127.0.0.1:1/none';

function freePort() {
  return new Promise((resolve, reject) => {
    const s = net.createServer();
    s.listen(0, () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
    s.on('error', reject);
  });
}

function start(extraEnv) {
  const env = { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, DATABASE_URL: DB, ...extraEnv };
  const child = spawn(process.execPath, [SERVER], { env, stdio: ['ignore', 'pipe', 'pipe'] });
  let output = '';
  child.stdout.on('data', (d) => {
    output += d;
  });
  child.stderr.on('data', (d) => {
    output += d;
  });
  return { child, output: () => output };
}

async function waitForHttp(port, ms) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try {
      return await fetch(`http://127.0.0.1:${port}/`);
    } catch {
      await new Promise((r) => setTimeout(r, 150));
    }
  }
  return null;
}

test('S2 server refuses to start without JWT_SECRET, and starts with it', async () => {
  const port = await freePort();

  // Blocked: no JWT_SECRET -> the process stops and says why.
  const bad = start({ PORT: String(port) });
  const code = await new Promise((resolve) => {
    const timer = setTimeout(() => {
      bad.child.kill();
      resolve('still-running');
    }, 8000);
    bad.child.on('exit', (c) => {
      clearTimeout(timer);
      resolve(c);
    });
  });
  assert.notEqual(code, 'still-running', 'server kept running without JWT_SECRET');
  assert.notEqual(code, 0);
  assert.match(bad.output(), /JWT_SECRET/);

  // Allowed: with JWT_SECRET it listens on PORT and answers HTTP.
  const good = start({ PORT: String(port), JWT_SECRET: 'test-only-value-for-boot-test' });
  try {
    const res = await waitForHttp(port, 8000);
    assert.ok(res, `server did not answer on port ${port}: ${good.output()}`);
    assert.equal(typeof res.status, 'number');
  } finally {
    good.child.kill();
  }
});

test('BOOT server listens on PORT from the environment', async () => {
  const port = await freePort();
  const s = start({ PORT: String(port), JWT_SECRET: 'test-only-value-for-boot-test' });
  try {
    const res = await waitForHttp(port, 8000);
    assert.ok(res, `nothing listening on ${port}: ${s.output()}`);
    const refused = await fetch(`http://127.0.0.1:${port + 1}/`).then(
      () => false,
      () => true,
    );
    assert.ok(refused, 'server should not answer on a different port');
  } finally {
    s.child.kill();
  }
});
