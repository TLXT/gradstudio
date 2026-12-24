'use strict';
// GS-1031 and GS-1032 already have one saved photo.
async function seed(client) {
  for (const bookingId of ['GS-1031', 'GS-1032']) {
    await client.query(
      'insert into gallery_selections (booking_id, photo_id, position) values ($1, $2, 0) on conflict do nothing',
      [bookingId, `preview-${bookingId}-1`],
    );
  }
}

module.exports = { seed };
