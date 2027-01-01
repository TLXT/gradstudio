'use strict';
// tools/check-test-changes.mjs (#75): a branch that edits or deletes an existing test or contract must
// say why in a commit message. Each case builds a small throwaway repository.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const SCRIPT = path.join(__dirname, '..', '..', 'tools', 'check-test-changes.mjs');
const EXISTING = [
  'server/test/a.test.js',
  'client/test/b.test.js',
  'checks/c.txt',
  'docs/api/d.md',
  'server/src/app.js',
];

// The marking image (node:22-slim) has no git. Only a missing program counts, not a failing command.
const hasGit = () => spawnSync('git', ['--version']).error?.code !== 'ENOENT';

// A repository with one commit on "main" holding EXISTING, and a work branch checked out on top of it.
function repo(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'test-change-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const git = (...args) => {
    const config = ['user.name=t', 'user.email=t@example.com', 'commit.gpgsign=false', 'core.autocrlf=false'];
    const res = spawnSync('git', [...config.flatMap((c) => ['-c', c]), ...args], { cwd: dir, encoding: 'utf8' });
    assert.equal(res.status, 0, res.stderr);
  };
  const write = (file, text) => {
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.writeFileSync(path.join(dir, file), text);
  };
  const commit = (message) => {
    git('add', '-A');
    git('commit', '-q', '--allow-empty', '-m', message);
  };
  const check = (base = 'main', cwd = dir) => spawnSync(process.execPath, [SCRIPT, base], { cwd, encoding: 'utf8' });
  git('init', '-q', '-b', 'main');
  for (const file of EXISTING) write(file, 'one\n');
  commit('start');
  git('switch', '-q', '-c', 'work');
  return { dir, git, write, commit, check };
}

// Without git no case can run. One test says so, so that the cases are not counted as passes.
const GIT = hasGit();
if (!GIT) {
  test('test-change check: NOT RUN, git is not installed', (t) => t.diagnostic('the check was not tested'));
}

function withGit(name, body) {
  if (GIT) test(name, (t) => body(repo(t)));
}

for (const file of EXISTING.slice(0, 4)) {
  withGit(`red: ${file} edited without a Test-change line`, ({ write, commit, check }) => {
    write(file, 'two\n');
    commit('edit');
    const res = check();
    assert.equal(res.status, 1, res.stderr);
    assert.ok(res.stderr.includes(file), res.stderr);
  });
}

withGit('red: run from a subfolder of the repository', ({ dir, write, commit, check }) => {
  write('server/test/a.test.js', 'two\n');
  commit('edit');
  const res = check('main', path.join(dir, 'server'));
  assert.equal(res.status, 1, res.stdout);
  assert.match(res.stderr, /server\/test\/a\.test\.js/);
});

withGit('red: a deleted or renamed test', ({ git, commit, check }) => {
  git('rm', '-q', 'server/test/a.test.js');
  git('mv', 'client/test/b.test.js', 'client/test/e.test.js');
  commit('remove');
  const res = check();
  assert.equal(res.status, 1, res.stderr);
  assert.match(res.stderr, /server\/test\/a\.test\.js/);
  assert.match(res.stderr, /client\/test\/b\.test\.js/);
});

withGit('red: a Test-change line with no reason', ({ write, commit, check }) => {
  write('server/test/a.test.js', 'two\n');
  commit('edit\n\nTest-change:   ');
  assert.equal(check().status, 1);
});

withGit('green: a commit of the branch gives the reason', ({ write, commit, check }) => {
  write('server/test/a.test.js', 'two\n');
  commit('edit');
  commit('why\n\nTest-change: the expected value was wrong');
  const res = check();
  assert.equal(res.status, 0, res.stderr);
});

withGit('green: new files, and changes outside the four folders', ({ write, commit, check }) => {
  write('server/test/new.test.js', 'one\n');
  write('server/src/app.js', 'two\n');
  commit('add');
  write('server/test/new.test.js', 'two\n');
  commit('edit the new file');
  const res = check();
  assert.equal(res.status, 0, res.stderr);
});

withGit('green: what main changed after the branch started is not counted', ({ git, write, commit, check }) => {
  write('server/src/app.js', 'two\n');
  commit('work');
  git('switch', '-q', 'main');
  write('server/test/a.test.js', 'two\n');
  commit('edit on main');
  git('switch', '-q', 'work');
  const res = check();
  assert.equal(res.status, 0, res.stderr);
});

withGit('red: a base that does not exist is an error, not a pass', ({ check }) => {
  assert.notEqual(check('origin/main').status, 0);
});
