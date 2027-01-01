// AGENTS.md: a test is never edited just to make it pass. A branch that changes or deletes a file that
// already exists in one of the folders below must say why, in a "Test-change: <reason>" line of at least
// one of its commit messages (#75).
//
//   node tools/check-test-changes.mjs [base]     base defaults to origin/main
//
// Exit 0: nothing to explain, or a reason is given. Exit 1: no reason. Exit 2: git failed.
import { execFileSync } from 'node:child_process';
import process from 'node:process';

const FOLDERS = ['server/test', 'client/test', 'checks', 'docs/api'];
const REASON = /^Test-change:[ \t]*\S/m;

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

const base = process.argv[2] ?? 'origin/main';
let changed;
let messages;
try {
  // "base...HEAD" compares with the point where the branch left base. Without rename detection a renamed
  // test shows up as one deleted file and one new file.
  changed = git(
    'diff',
    '--name-status',
    '--no-renames',
    '-z',
    `${base}...HEAD`,
    '--',
    ...FOLDERS.map((folder) => `:(top)${folder}`),
  ).split('\0');
  messages = git('log', '--format=%B', `${base}..HEAD`);
} catch (error) {
  process.stderr.write(`Cannot compare with ${base}: ${error.message}\n`);
  process.exit(2);
}

// The -z output alternates status and path. "A" is a new file, which needs no reason.
const touched = changed.filter((_, i) => i % 2 === 1 && changed[i - 1] !== 'A');

if (touched.length > 0 && !REASON.test(messages)) {
  process.stderr.write(
    `Existing tests or contracts were edited or deleted since ${base}:\n` +
      touched.map((file) => `  ${file}\n`).join('') +
      'No commit of this branch has a "Test-change: <reason>" line. Add a commit that has one, for example\n' +
      '  git commit --allow-empty -m "docs: why the tests changed" -m "Test-change: <reason>"\n',
  );
  process.exit(1);
}
process.stdout.write(`Test-change check passed: ${touched.length} existing file(s) changed since ${base}.\n`);
