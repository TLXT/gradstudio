'use strict';
// Jobs and previews of the seeded bookings. GS-1024 gets its jobs from the deposit, not from here.
const JOBS = [
  ['GS-1031', 'shoot', 'completed'],
  ['GS-1031', 'edit', 'pending'],
  ['GS-1032', 'shoot', 'completed'],
  ['GS-1032', 'edit', 'completed'],
  ['GS-1033', 'shoot', 'completed'],
];
const PREVIEWS = [
  ['GS-1031', 2],
  ['GS-1032', 2],
  ['GS-1033', 31],
];
const TITLES = { shoot: 'Chụp ảnh', edit: 'Chỉnh ảnh' };

async function seed(client) {
  for (const [bookingId, type, status] of JOBS) {
    await client.query(
      `insert into jobs (id, booking_id, assignee_id, title, task_type, status, location)
       values ($1, $2, 'staff-tuan', $3, $4, $5, $6) on conflict do nothing`,
      [`job-${bookingId}-${type}`, bookingId, TITLES[type], type, status, type === 'shoot' ? 'Phòng B' : 'Studio'],
    );
  }
  for (const [bookingId, count] of PREVIEWS) {
    for (let n = 1; n <= count; n += 1) {
      await client.query(
        `insert into previews (id, booking_id, job_id, storage_key, mime, size_bytes, alt, position)
         values ($1, $2, $3, 'seed:placeholder', 'image/png', 1, $4, $5) on conflict do nothing`,
        [
          `preview-${bookingId}-${n}`,
          bookingId,
          `job-${bookingId}-shoot`,
          `Ảnh minh họa ${n} của booking ${bookingId}`,
          n,
        ],
      );
    }
  }
}

module.exports = { seed };
