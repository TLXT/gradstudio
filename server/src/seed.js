'use strict';
// Creates every module's tables, then loads its demo rows. Safe to run again.
// Used by `npm run seed` and by the test helper resetDb().
const fs = require('node:fs');
const path = require('node:path');
const db = require('./db');

// Order matters: later modules may point to earlier ones (users first).
// A module without a folder yet is skipped, so each owner adds theirs without touching this list's logic.
const MODULES = [
  'users', 'catalogue', 'chat', 'schedule', 'bookings',
  'settings', 'payments', 'jobs', 'gallery', 'reminders',
];

async function seedAll() {
  await db.tx(async (client) => {
    for (const name of MODULES) {
      const dir = path.join(__dirname, 'modules', name);
      const schemaFile = path.join(dir, 'schema.sql');
      if (fs.existsSync(schemaFile)) await client.query(fs.readFileSync(schemaFile, 'utf8'));
      const seedFile = path.join(dir, 'seed.js');
      if (fs.existsSync(seedFile)) await require(seedFile).seed(client);
    }
  });
}

module.exports = { seedAll, MODULES };

if (require.main === module) {
  seedAll()
    .then(() => {
      process.stdout.write('Seed done.\n');
    })
    .catch((err) => {
      process.stderr.write(`Seed failed: ${err.message}\n`);
      process.exitCode = 1;
    })
    .finally(() => db.close());
}
