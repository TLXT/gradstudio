'use strict';
// Optional manual browser fixture. Never runs in npm test. The Python isolated
// runner supplies a disposable database; this file refuses any other database.
// Stop by creating tmp/pa4-nguyen-stop-preview after this fixture starts.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const config = require('../../../server/src/config/env');
const db = require('../../../server/src/db');
const { createApp } = require('../../../server/src/app');
const { seedAll } = require('../../../server/src/seed');
const root = path.resolve(__dirname, '../../..');

test('N7 manual preview fixture serves isolated API and built client until stopped', { timeout: 850000 }, async () => {
  const url = new URL(config.databaseUrl);
  assert.equal(url.hostname, '127.0.0.1');
  assert.equal(url.pathname, '/gradstudio_nguyen_test');
  let apiServer;
  let preview;
  const started = Date.now();
  const stop = path.join(root, 'tmp/pa4-nguyen-stop-preview');
  try {
    await seedAll();
    apiServer = await new Promise((resolve, reject) => {
      const server = createApp().listen(3001, '127.0.0.1', () => resolve(server));
      server.once('error', reject);
    });
    preview = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '4173', '--strictPort'], {
      cwd: path.join(root, 'client'), stdio: 'ignore', windowsHide: true,
    });
    let previewError;
    preview.on('error', error => { previewError = error; });
    for (let attempt = 0; attempt < 60; attempt++) {
      if (previewError) throw previewError;
      assert.equal(preview.exitCode, null, 'Preview exited before readiness');
      try {
        const response = await fetch('http://127.0.0.1:4173/superadmin/settings');
        if (response.ok) break;
      } catch (_) { /* wait for the child to bind */ }
      if (attempt === 59) throw new Error('Preview did not become ready');
      await new Promise(resolve => setTimeout(resolve, 250));
    }
    const proxy = await fetch('http://127.0.0.1:4173/api/auth/me');
    assert.equal(proxy.status, 401, 'Preview must proxy to the real API');
    while (!(fs.existsSync(stop) && fs.statSync(stop).mtimeMs >= started)) {
      assert.ok(Date.now() - started < 800000, 'Manual preview expired; closing its processes');
      if (previewError) throw previewError;
      assert.equal(preview.exitCode, null, 'Preview stopped unexpectedly');
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  } finally {
    if (preview && preview.exitCode === null) {
      const closed = new Promise(resolve => preview.once('close', resolve));
      preview.kill();
      await closed;
    }
    if (apiServer) {
      apiServer.closeAllConnections();
      await new Promise(resolve => apiServer.close(resolve));
    }
    await db.close();
  }
});
