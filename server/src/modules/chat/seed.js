'use strict';
const config = require('../../config/env');

async function seed(client) {
  const now = config.now();
  // Existing booked/pending fixtures are distinct from the interactive create story.
  for (const [id, owner, status] of [
    ...['GS-1024', 'GS-1030', 'GS-1031', 'GS-1032', 'GS-1033'].map((id) => [
      `conv-seed-${id}`,
      'customer-linh',
      'confirmed',
    ]),
    ['conv-linh-create-pa4', 'customer-linh', 'unanswered'],
    ['conv-customer2-pa4', 'customer-2', 'unanswered'],
  ]) {
    await client.query(
      `insert into conversations (id, customer_id, package_id, status, created_at, updated_at)
       values ($1, $2, $3, $4, $5, $5) on conflict (id) do update set customer_id=excluded.customer_id,
         package_id=excluded.package_id, status=excluded.status,
         created_at=excluded.created_at, updated_at=excluded.updated_at`,
      [id, owner, 'graduation-premium', status, now],
    );
    // Re-seeding deliberately resets the demo conversation's active agreement.
    await client.query('update proposals set is_active=false where conversation_id=$1', [id]);
  }
}

module.exports = { seed };
