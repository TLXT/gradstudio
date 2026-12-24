'use strict';

async function seed(client) {
  await client.query(
    `insert into studio_settings (id, opens_at, closes_at, reminder_offset_hours, time_zone)
     values ($1, $2, $3, $4, $5) on conflict (id) do update set opens_at=excluded.opens_at,
       closes_at=excluded.closes_at, reminder_offset_hours=excluded.reminder_offset_hours,
       time_zone=excluded.time_zone`,
    ['studio', '08:00', '19:00', 24, 'Asia/Ho_Chi_Minh'],
  );
}

module.exports = { seed };
