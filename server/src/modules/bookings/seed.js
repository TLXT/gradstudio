'use strict';
const config = require('../../config/env');

async function seed(client) {
  const now = config.now();
  for (const [id, day, shootStart, shootEnd, makeupStart, makeupEnd, status, balance, ready, url] of [
    ['GS-1024', '24', '14:00', '16:00', '13:00', '14:00', 'pending_deposit', 'pending', false, null],
    ['GS-1030', '24', '09:00', '11:00', '08:00', '09:00', 'pending_deposit', 'pending', false, null],
    ['GS-1031', '27', '14:00', '16:00', '13:00', '14:00', 'booked', 'pending', false, null],
    ['GS-1032', '28', '14:00', '16:00', '13:00', '14:00', 'booked', 'paid', true, '/demo/gs-1027-final.webp'],
    ['GS-1033', '29', '14:00', '16:00', '13:00', '14:00', 'booked', 'pending', false, null],
  ]) {
    const at = (time) => `2026-10-${day}T${time}:00+07:00`;
    const conversationId = `conv-seed-${id}`;
    const proposalId = `proposal-seed-${id}`;
    const schedule = {
      makeup: { staffId: 'staff-mai', startsAt: at(makeupStart), endsAt: at(makeupEnd) },
      shoot: { staffId: 'staff-tuan', roomId: 'room-b', startsAt: at(shootStart), endsAt: at(shootEnd) },
    };
    await client.query(
      `insert into proposals (id, conversation_id, package_id, schedule, status, is_active, created_at, decided_at)
       values ($1, $2, $3, $4, 'accepted', true, $5, $5) on conflict (id) do update set
         schedule=excluded.schedule, status=excluded.status, is_active=true,
         created_at=excluded.created_at, decided_at=excluded.decided_at`,
      [proposalId, conversationId, 'graduation-premium', JSON.stringify(schedule), now],
    );
    await client.query(
      `insert into bookings (id, conversation_id, proposal_id, customer_id, package_id, package_name, photo_quota,
         status, total_amount, deposit_amount, balance_amount, deposit_status, balance_status,
         photographer_id, makeup_id, room_id, shoot_starts_at, shoot_ends_at, makeup_starts_at, makeup_ends_at,
         final_file_url, photos_ready, created_at, updated_at)
       values ($1,$2,$3,'customer-linh','graduation-premium','Tốt nghiệp Premium',30,$4,
         1800000,540000,1260000,$5,$6,'staff-tuan','staff-mai','room-b',$7,$8,$9,$10,$11,$12,$13,$13)
       on conflict (id) do update set status=excluded.status, total_amount=excluded.total_amount,
         deposit_amount=excluded.deposit_amount, balance_amount=excluded.balance_amount,
         deposit_status=excluded.deposit_status, balance_status=excluded.balance_status,
         photographer_id=excluded.photographer_id, makeup_id=excluded.makeup_id, room_id=excluded.room_id,
         shoot_starts_at=excluded.shoot_starts_at, shoot_ends_at=excluded.shoot_ends_at,
         makeup_starts_at=excluded.makeup_starts_at, makeup_ends_at=excluded.makeup_ends_at,
         final_file_url=excluded.final_file_url, photos_ready=excluded.photos_ready,
         created_at=excluded.created_at, updated_at=excluded.updated_at`,
      [
        id,
        conversationId,
        proposalId,
        status,
        status === 'booked' ? 'paid' : 'pending',
        balance,
        at(shootStart),
        at(shootEnd),
        at(makeupStart),
        at(makeupEnd),
        url,
        ready,
        now,
      ],
    );
  }
}

module.exports = { seed };
