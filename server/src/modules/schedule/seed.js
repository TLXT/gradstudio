'use strict';

async function seed(client) {
  for (const row of [
    ['staff-mai', 'Mai', 'makeup', 'staff-mai'],
    ['staff-tuan', 'Tuấn', 'photographer', 'staff-tuan'],
    ['room-b', 'Phòng B', 'room', null],
  ]) {
    await client.query(
      `insert into studio_resources (id, name, kind, user_id) values ($1, $2, $3, $4)
       on conflict (id) do update set name=excluded.name, kind=excluded.kind, user_id=excluded.user_id`,
      row,
    );
  }
  await client.query(
    `insert into resource_busy (id, resource_id, starts_at, ends_at, reason) values ($1, $2, $3, $4, $5)
     on conflict (id) do update set resource_id=excluded.resource_id, starts_at=excluded.starts_at,
       ends_at=excluded.ends_at, reason=excluded.reason`,
    [
      'busy-mai-20261024',
      'staff-mai',
      '2026-10-24T08:00:00+07:00',
      '2026-10-24T12:00:00+07:00',
      'Mai bận makeup từ 08:00 đến 12:00.',
    ],
  );
}

module.exports = { seed };
