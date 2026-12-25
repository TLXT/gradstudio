'use strict';
// Past successful payments of the seeded bookings (docs/handoffs/tan.md).
const PAID = [
  ['GS-1031', 'deposit'],
  ['GS-1032', 'deposit'],
  ['GS-1032', 'balance'],
  ['GS-1033', 'deposit'],
];

async function seed(client) {
  for (const [bookingId, kind] of PAID) {
    await client.query(
      `insert into payments (id, booking_id, kind, amount, status, gateway_url, finalized_at)
       values ($1, $2, $3, $4, 'succeeded', 'seed', now()) on conflict do nothing`,
      [`pay-${bookingId}-${kind}-1`, bookingId, kind, kind === 'deposit' ? 540000 : 1260000],
    );
  }
}

module.exports = { seed };
