'use strict';
// TẠM (#35): only GET /api/bookings/{id} (docs/api/05-bookings.md), needed by the payment screens and tests.
const express = require('express');
const db = require('../../db');
const { AppError } = require('../../errors');
const { requireAuth, requireRole } = require('../../middleware/auth');
const { findBooking, paymentOf } = require('./service');

const router = express.Router();
const ROOMS = { 'room-b': 'Phòng B' };

// One booking as docs/api/05-bookings.md shows it; the final link is for admins only.
async function serialize(b, role) {
  const { rows } = await db.query('select id, name from users where id = any($1)',
    [[b.customer_id, b.photographer_id, b.makeup_id].filter(Boolean)]);
  const name = (id) => rows.find((u) => u.id === id)?.name ?? null;
  return {
    id: b.id,
    customer: { id: b.customer_id, name: name(b.customer_id) },
    package: { id: b.package_id, name: b.package_name },
    status: b.status,
    schedule: {
      makeup: b.makeup_id ? { staffId: b.makeup_id, startsAt: b.makeup_starts_at, endsAt: b.makeup_ends_at } : null,
      shoot: { staffId: b.photographer_id, roomId: b.room_id, startsAt: b.shoot_starts_at, endsAt: b.shoot_ends_at },
    },
    resourceLabels: {
      makeupStaff: b.makeup_id ? name(b.makeup_id) : null,
      photographer: name(b.photographer_id),
      room: ROOMS[b.room_id] ?? b.room_id,
    },
    payment: paymentOf(b),
    photosReady: b.photos_ready,
    ...(role === 'admin' ? { finalFileUrl: b.final_file_url } : {}),
    createdAt: b.created_at,
    updatedAt: b.updated_at,
  };
}

const readers = [requireAuth, requireRole('customer', 'admin')];

router.get('/bookings', ...readers, async (req, res) => {
  const mine = req.user.role === 'customer';
  const { rows } = mine
    ? await db.query('select * from bookings where customer_id = $1 order by shoot_starts_at, id', [req.user.id])
    : await db.query('select * from bookings order by shoot_starts_at, id');
  res.json(await Promise.all(rows.map((b) => serialize(b, req.user.role))));
});

router.get('/bookings/:bookingId', ...readers, async (req, res) => {
  const b = await findBooking(db, req.params.bookingId);
  if (!b || (req.user.role === 'customer' && b.customer_id !== req.user.id)) {
    throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy booking.');
  }
  res.json(await serialize(b, req.user.role));
});

module.exports = router;
