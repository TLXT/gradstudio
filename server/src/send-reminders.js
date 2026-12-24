'use strict';

const db = require('./db');
const { sendDueReminders } = require('./modules/reminders/email');

async function main() {
  try {
    const counts = await sendDueReminders();
    process.stdout.write(`${JSON.stringify(counts)}\n`);
    if (counts.failed) process.exitCode = 1;
  } catch (_) {
    // Do not echo DB connection strings or SMTP credentials from library errors.
    process.stderr.write('Reminder worker failed. Check database schema/connectivity and SMTP configuration.\n');
    process.exitCode = 1;
  } finally {
    await db.close();
  }
}

main().catch(() => {
  process.exitCode = 1;
});
