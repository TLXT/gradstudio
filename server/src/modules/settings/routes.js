'use strict';
const router = require('express').Router();
const db = require('../../db');
const { AppError } = require('../../errors');
const { requireAuth, requireRole } = require('../../middleware/auth');
const { validateBody, validateQuery } = require('../../middleware/validate');
const { readSettings, saveSettings } = require('./service');

router.get('/settings', requireAuth, requireRole('superadmin'), validateQuery({}), async (req, res) => {
  res.json(await db.tx((client) => readSettings(client)));
});

router.put(
  '/settings',
  requireAuth,
  requireRole('superadmin'),
  validateQuery({}),
  validateBody({
    openingHours: { type: 'object', required: true },
    reminderOffsetHours: { type: 'integer', required: true },
  }),
  async (req, res) => {
    const { openingHours, reminderOffsetHours } = req.valid.body;
    const errors = Object.create(null);
    const validTime = (value) => typeof value === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
    for (const key of Object.keys(openingHours)) {
      if (!['opensAt', 'closesAt'].includes(key)) errors[`openingHours.${key}`] = 'Trường không được hỗ trợ.';
    }
    for (const key of ['opensAt', 'closesAt']) {
      if (!validTime(openingHours[key])) errors[`openingHours.${key}`] = 'Nhập giờ hợp lệ theo HH:mm.';
    }
    if (
      validTime(openingHours.opensAt) &&
      validTime(openingHours.closesAt) &&
      openingHours.opensAt >= openingHours.closesAt
    ) {
      errors['openingHours.closesAt'] = 'Giờ đóng cửa phải sau giờ mở cửa trong cùng ngày.';
    }
    // Checked here, not by validateBody, so it is reported together with the opening hours.
    if (reminderOffsetHours < 1 || reminderOffsetHours > 168) errors.reminderOffsetHours = 'Nhập từ 1 đến 168 giờ.';
    if (Object.keys(errors).length) throw new AppError(400, 'VALIDATION_ERROR', 'Dữ liệu không hợp lệ.', errors);
    res.json(await db.tx((client) => saveSettings(client, { openingHours, reminderOffsetHours })));
  },
);

module.exports = router;
