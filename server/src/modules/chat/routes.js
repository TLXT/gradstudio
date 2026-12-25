'use strict';
const router = require('express').Router();
const db = require('../../db');
const { requireAuth, requireRole } = require('../../middleware/auth');
const { validateBody, validateParams, validateQuery } = require('../../middleware/validate');
const service = require('./service');
const id = { type: 'string', required: true, minLength: 1, maxLength: 64 };
const params = validateParams({ conversationId: id });
router.get(
  '/conversations',
  requireAuth,
  requireRole('admin', 'customer'),
  validateQuery({ status: { type: 'string', enum: ['unanswered', 'advising', 'confirmed', 'completed'] } }),
  async (req, res) => res.json(await db.tx((client) => service.list(client, req.user, req.valid.query.status))),
);
router.post('/conversations', requireAuth, requireRole('customer'), validateQuery({}), async (req, res) =>
  res.status(201).json(await db.tx((client) => service.create(client, req.user, req.body))),
);
router.get(
  '/conversations/:conversationId',
  requireAuth,
  requireRole('admin', 'customer'),
  params,
  validateQuery({}),
  async (req, res) => res.json(await db.tx((client) => service.detail(client, req.params.conversationId, req.user))),
);
router.post(
  '/conversations/:conversationId/messages',
  requireAuth,
  requireRole('admin', 'customer'),
  params,
  validateQuery({}),
  validateBody({ text: { type: 'string', required: true, trim: true, minLength: 1, maxLength: 3000 } }),
  async (req, res) =>
    res
      .status(201)
      .json(await db.tx((client) => service.reply(client, req.params.conversationId, req.user, req.valid.body.text))),
);
router.post(
  '/conversations/:conversationId/proposals',
  requireAuth,
  requireRole('admin'),
  params,
  validateQuery({}),
  validateBody({ schedule: { type: 'object', required: true }, packageId: { ...id, required: false } }),
  async (req, res) =>
    res
      .status(201)
      .json(await db.tx((client) => service.propose(client, req.params.conversationId, req.user, req.valid.body))),
);
router.post(
  '/conversations/:conversationId/proposals/:proposalId/decision',
  requireAuth,
  requireRole('customer'),
  validateParams({ conversationId: id, proposalId: id }),
  validateQuery({}),
  validateBody({ decision: { type: 'string', required: true, enum: ['accept', 'decline'] } }),
  async (req, res) =>
    res.json(
      await db.tx((client) =>
        service.decide(client, req.params.conversationId, req.params.proposalId, req.user, req.valid.body.decision),
      ),
    ),
);
module.exports = router;
