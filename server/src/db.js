'use strict';
// PostgreSQL access. The only connection setting is DATABASE_URL (via config).
// Every query takes its values as parameters ($1, $2, ...), never string-built SQL.
const { Pool } = require('pg');
const config = require('./config/env');

let pool = null;

function getPool() {
  if (!pool) {
    if (!config.databaseUrl) {
      throw new Error('DATABASE_URL is not set. Copy .env.example to .env and point it to a PostgreSQL database.');
    }
    pool = new Pool({ connectionString: config.databaseUrl });
    pool.on('error', (err) => {
      process.stderr.write(`Idle database client error: ${err.message}\n`);
    });
  }
  return pool;
}

function query(text, params = []) {
  return getPool().query(text, params);
}

// Runs fn(client) inside one transaction: commit if it resolves, rollback if it throws.
async function tx(fn) {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    try {
      await client.query('ROLLBACK');
    } catch (rollbackErr) {
      process.stderr.write(`Rollback failed: ${rollbackErr.message}\n`);
    }
    throw err;
  } finally {
    client.release();
  }
}

async function close() {
  if (pool) {
    const p = pool;
    pool = null;
    await p.end();
  }
}

module.exports = { query, tx, close };
