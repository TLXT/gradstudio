'use strict';
const router = require('express').Router();
const db = require('../../db');
const { requireAuth, requireRole } = require('../../middleware/auth');
const { validateBody, validateQuery } = require('../../middleware/validate');
const { checkSchedule, resourcesForDay } = require('./service');

router.get(
  '/schedule/resources',
  requireAuth,
  requireRole('admin'),
  validateQuery({ date: { type: 'string', required: true } }),
  async (req, res) => {
    const result = await db.tx((client) => resourcesForDay(client, req.valid.query.date));
    res.json(result);
  },
);

router.post(
  '/schedule/check',
  requireAuth,
  requireRole('admin'),
  validateQuery({}),
  validateBody({ schedule: { type: 'object', required: true } }),
  async (req, res) => {
    const result = await db.tx((client) => checkSchedule(client, req.valid.body.schedule));
    res.json(result);
  },
);

module.exports = router;
