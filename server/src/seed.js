'use strict';
// Creates every module's tables, empties them, then loads the demo rows. Running it again DELETES all data.
// Used by `npm run seed` and by the test helper resetDb().
const fs = require('node:fs');
const path = require('node:path');
const db = require('./db');

// Order matters: later modules may point to earlier ones (users first).
// A module without a folder yet is skipped, so each owner adds theirs without touching this list's logic.
const MODULES = [
  'users',
  'catalogue',
  'chat',
  'schedule',
  'bookings',
  'settings',
  'payments',
  'jobs',
  'gallery',
  'reminders',
];

async function seedAll() {
  await db.tx(async (client) => {
    for (const name of MODULES) {
      const schemaFile = path.join(__dirname, 'modules', name, 'schema.sql');
      if (fs.existsSync(schemaFile)) await client.query(fs.readFileSync(schemaFile, 'utf8'));
    }
    // Same state on an empty and on a used database. A literal statement, for the S1 scan.
    await client.query(`truncate table
      users, catalogue_studio, catalogue_process_steps, catalogue_shoot_types, catalogue_services,
      catalogue_photos, catalogue_extras, catalogue_packages, catalogue_package_extras,
      catalogue_reviews, catalogue_hero_video, catalogue_albums, catalogue_slides,
      catalogue_style_frames, conversations, messages, proposals, studio_resources, resource_busy,
      bookings, studio_settings, payments, jobs, previews, gallery_selections, reminders
      restart identity cascade`);
    for (const name of MODULES) {
      const seedFile = path.join(__dirname, 'modules', name, 'seed.js');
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
