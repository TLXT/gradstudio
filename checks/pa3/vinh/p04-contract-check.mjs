import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const evidence = dirname(fileURLToPath(import.meta.url));
const root = resolve(evidence, '../../..');
const summary = [];
const requestLogs = [];

async function start(port) {
  const env = { ...process.env, MOCK_MODE: 'normal' };
  if (port === undefined) delete env.PORT;
  else env.PORT = String(port);
  const child = spawn(process.execPath, ['mock/server.mjs'], { cwd: root, env, windowsHide: true });
  let stderr = '';
  child.stdout.on('data', chunk => requestLogs.push(chunk.toString('utf8')));
  const base = await new Promise((accept, reject) => {
    const timer = setTimeout(() => { child.kill(); reject(new Error('Mock startup timeout.')); }, 10000);
    child.stderr.on('data', chunk => {
      stderr += chunk;
      const match = stderr.match(/listening PORT=(\d+)/);
      if (match) { clearTimeout(timer); accept(`http://127.0.0.1:${match[1]}`); }
    });
    child.once('error', error => { clearTimeout(timer); reject(error); });
    child.once('exit', code => { clearTimeout(timer); reject(new Error(`Mock exited ${code}: ${stderr}`)); });
  });
  return { child, base };
}

async function check(file, base, target) {
  const args = ['tools/contract-check.mjs', '--repo', '.', '--base', base, '--only', file, '--strict-values', '--json', target];
  const child = spawn(process.execPath, args, { cwd: root, windowsHide: true });
  let stdout = ''; let stderr = '';
  child.stdout.on('data', chunk => { stdout += chunk; });
  child.stderr.on('data', chunk => { stderr += chunk; });
  const [exitCode] = await once(child, 'close');
  return { args, stdout, stderr, exitCode };
}

for (const [file, slug, port] of [['01-auth.md', 'auth', undefined], ['02-catalogue.md', 'catalogue', 0]]) {
  let server;
  try {
    server = await start(port);
    const outputFile = `checks/pa3/vinh/contract-${slug}.json`;
    const run = await check(file, server.base, outputFile);
    await writeFile(resolve(evidence, `contract-${slug}.txt`), run.stdout + run.stderr);
    const report = JSON.parse(await readFile(resolve(root, outputFile), 'utf8'));
    summary.push({ resource: file, base: server.base, command: [process.execPath, ...run.args], exitCode: run.exitCode,
      examples: report.examples.length, failedLines: report.fails, report: outputFile, freshNormalProcess: true });
    console.log(`${file}: exit=${run.exitCode}, ${report.examples.filter(item => item.ok).length}/${report.examples.length} examples; ${server.base}`);
  } catch (error) {
    summary.push({ resource: file, result: 'FAIL', error: error.message });
    console.error(error.message);
  } finally {
    if (server && server.child.exitCode === null && server.child.signalCode === null) {
      const closed = once(server.child, 'close'); server.child.kill(); await closed;
    }
  }
}
await writeFile(resolve(evidence, 'p04-checker-results.json'), JSON.stringify({
  recordedAtUtc: new Date().toISOString(), scope: 'Only M01 auth/catalogue, one fresh normal mock per resource. --only deliberately skips full-index coverage.',
  summary, fullApi: 'NOT RUN: M02/M03 handler/contract files are absent in checkout.',
}, null, 2) + '\n');
await writeFile(resolve(evidence, 'p04-contract-requests.log'), requestLogs.join(''));
process.exitCode = summary.every(item => item.exitCode === 0) ? 0 : 1;
