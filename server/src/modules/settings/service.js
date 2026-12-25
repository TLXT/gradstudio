'use strict';

async function readSettings(client) {
  const { rows } = await client.query('select * from studio_settings where id=$1', ['studio']);
  const row = rows[0];
  return {
    openingHours: {
      opensAt: row ? row.opens_at.slice(0, 5) : '08:00',
      closesAt: row ? row.closes_at.slice(0, 5) : '19:00',
    },
    reminderOffsetHours: row ? row.reminder_offset_hours : 24,
    timeZone: row ? row.time_zone : 'Asia/Ho_Chi_Minh',
  };
}

async function getReminderOffsetHours(client) {
  return (await readSettings(client)).reminderOffsetHours;
}

async function saveSettings(client, { openingHours, reminderOffsetHours }) {
  // A single atomic statement; existing booking reminders are deliberately
  // untouched. Rescheduling is responsible for applying the latest offset.
  await client.query(
    `insert into studio_settings (id,opens_at,closes_at,reminder_offset_hours,time_zone)
     values ('studio',$1,$2,$3,'Asia/Ho_Chi_Minh') on conflict (id) do update set
       opens_at=excluded.opens_at,closes_at=excluded.closes_at,
       reminder_offset_hours=excluded.reminder_offset_hours`,
    [openingHours.opensAt, openingHours.closesAt, reminderOffsetHours],
  );
  return readSettings(client);
}

module.exports = { readSettings, getReminderOffsetHours, saveSettings };
