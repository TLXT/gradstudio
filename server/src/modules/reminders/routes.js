'use strict';
// The customer's own reminders. Contract: docs/api/07-reminders.md.
const express = require('express');
const db = require('../../db');
const { requireAuth, requireRole } = require('../../middleware/auth');

const router = express.Router();

router.get('/me/reminders', requireAuth, requireRole('customer'), async (req, res) => {
  const { rows } = await db.query(
    `select r.* from reminders r join bookings b on b.id = r.booking_id
      where b.customer_id = $1 order by r.scheduled_at, r.id`,
    [req.user.id],
  );
  res.json(
    rows.map((r) => ({
      id: r.id,
      bookingId: r.booking_id,
      scheduledAt: r.scheduled_at,
      milestoneAt: r.milestone_at,
      channels: r.channels,
      emailStatus: r.email_status,
      message: r.message,
    })),
  );
});

module.exports = router;
