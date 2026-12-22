'use strict';
// Run from repo root:
// node --env-file=server/.env checks/pa4/nguyen/check-db-connection.cjs
// Only reads connection metadata inside a read-only transaction. No seed/reset.
const { createRequire } = require('node:module');
const path = require('node:path');
const requireServer = createRequire(path.resolve(__dirname, '../../../server/package.json'));
const { Client } = requireServer('pg');
const config = require('../../../server/src/config/env');

async function main() {
  if (!config.databaseUrl.trim()) {
    process.stderr.write('DATABASE_URL chưa được điền trong server/.env; chưa thử kết nối.\n');
    process.exitCode = 2;
    return;
  }
  const client = new Client({ connectionString: config.databaseUrl,
    connectionTimeoutMillis: 8000, query_timeout: 8000,
    application_name: 'gradstudio-readonly-connection-check' });
  let connected = false;
  try {
    await client.connect();
    connected = true;
    await client.query('begin read only');
    const { rows } = await client.query(
      `select current_database() as database, current_user as db_user,
         current_setting('transaction_read_only') as read_only,
         (select ssl from pg_stat_ssl where pid=pg_backend_pid()) as backend_ssl`);
    if (rows[0].read_only !== 'on') throw new Error('Read-only transaction was not enabled');
    // Through a pooler, pg_stat_ssl describes the pooler-to-database leg.
    // Inspect the actual Node socket for the application's verified TLS leg.
    const stream = client.connection.stream;
    process.stdout.write(JSON.stringify({ connected: true, ...rows[0],
      client_tls: stream.encrypted === true,
      certificate_authorized: stream.encrypted ? stream.authorized === true : false,
      tls_version: stream.encrypted ? stream.getProtocol() : null }) + '\n');
  } catch (error) {
    // Never print the URL, password, full error object, stack or connection options.
    const code = typeof error.code === 'string' && /^[A-Z0-9_]+$/.test(error.code) ? error.code : 'CONNECTION_CHECK_FAILED';
    process.stderr.write(`Chưa kiểm tra kết nối thành công (${code}). Kiểm tra cấu hình, SSL và mạng; không gửi mật khẩu vào chat.\n`);
    process.exitCode = 1;
  } finally {
    if (connected) await client.query('rollback').catch(() => {});
    await client.end().catch(() => {});
  }
}

main().catch(() => {
  process.stderr.write('Không chạy được kiểm tra kết nối; kiểm tra cấu hình local.\n');
  process.exitCode = 1;
});
