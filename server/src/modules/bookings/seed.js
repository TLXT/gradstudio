'use strict';
// TẠM (#35): fixtures of docs/handoffs/tan.md. All belong to Linh, package Premium.
const at = (day, time) => `2026-10-${day}T${time}:00+07:00`;

// id, status, deposit, balance, day, makeup [start, end], shoot [start, end], photosReady, finalFileUrl
const BOOKINGS = [
  ['GS-1024', 'pending_deposit', 'pending', 'pending', '24', ['13:00', '14:00'], ['14:00', '16:00'], false, null],
  ['GS-1030', 'pending_deposit', 'pending', 'pending', '24', ['08:00', '09:00'], ['09:00', '11:00'], false, null],
  ['GS-1031', 'booked', 'paid', 'pending', '27', null, ['14:00', '16:00'], false, null],
  ['GS-1032', 'booked', 'paid', 'paid', '28', null, ['14:00', '16:00'], true, '/demo/gs-1027-final.webp'],
  ['GS-1033', 'booked', 'paid', 'pending', '29', null, ['14:00', '16:00'], false, null],
];

async function seed(client) {
  for (const [id, status, deposit, balance, day, makeup, shoot, ready, link] of BOOKINGS) {
    await client.query(
      `insert into bookings (id, customer_id, status, package_id, package_name, photo_quota, total_amount, deposit_amount,
         balance_amount, deposit_status, balance_status, photographer_id, makeup_id, room_id, shoot_starts_at,
         shoot_ends_at, makeup_starts_at, makeup_ends_at, final_file_url, photos_ready)
       values ($1, 'customer-linh', $2, 'graduation-premium', 'Tốt nghiệp Premium', 30, 1800000, 540000, 1260000,
         $3, $4, 'staff-tuan', $5, 'room-b', $6, $7, $8, $9, $10, $11)
       on conflict (id) do nothing`,
      [id, status, deposit, balance, makeup ? 'staff-mai' : null, at(day, shoot[0]), at(day, shoot[1]),
        makeup && at(day, makeup[0]), makeup && at(day, makeup[1]), link, ready],
    );
  }
  await client.query(
    `insert into resource_busy (resource_type, resource_id, starts_at, ends_at, reason)
     values ('staff', 'staff-mai', $1, $2, 'Mai bận từ 08:00 đến 12:00.') on conflict do nothing`,
    [at('24', '08:00'), at('24', '12:00')],
  );
}

module.exports = { seed };
