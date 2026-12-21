'use strict';

async function readSettings(client) {
  const { rows } = await client.query('select * from studio_settings where id=$1', ['studio']);
  const row = rows[0];
  return {
    openingHours: { opensAt: row ? row.opens_at.slice(0, 5) : '08:00',
      closesAt: row ? row.closes_at.slice(0, 5) : '19:00' },
    reminderOffsetHours: row ? row.reminder_offset_hours : 24,
    timeZone: row ? row.time_zone : 'Asia/Ho_Chi_Minh',
  };
}

async function getReminderOffsetHours(client) {
  return (await readSettings(client)).reminderOffsetHours;
}

module.exports = { readSettings, getReminderOffsetHours };
