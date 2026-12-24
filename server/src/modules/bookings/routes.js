'use strict';
const router = require('express').Router();
const db = require('../../db');
const { AppError } = require('../../errors');
const { requireAuth, requireRole } = require('../../middleware/auth');
const { validateParams, validateQuery, validateBody } = require('../../middleware/validate');
const {
  scheduleFromBooking,
  rescheduleBooking,
  cancelPendingBooking,
  saveFinalLink,
  createBooking,
} = require('./service');
function view(row) {
  return {
    id: row.id,
    customer: { id: row.customer_id, name: row.customer_name },
    package: { id: row.package_id, name: row.package_name },
    status: row.status,
    schedule: scheduleFromBooking(row),
    resourceLabels: { makeupStaff: row.makeup_name || null, photographer: row.photographer_name, room: row.room_name },
    updatedAt: new Date(row.updated_at).toISOString(),
    payment: {
      currency: 'VND',
      totalAmount: row.total_amount,
      depositAmount: row.deposit_amount,
      balanceAmount: row.balance_amount,
      depositStatus: row.deposit_status,
      balanceStatus: row.balance_status,
    },
  };
}
router.get(
  '/bookings',
  requireAuth,
  requireRole('admin', 'customer'),
  validateQuery({ status: { type: 'string', enum: ['pending_deposit', 'booked', 'completed', 'cancelled'] } }),
  async (req, res) => {
    const { rows } = await db.query(
      `select b.*,u.name as customer_name,m.name as makeup_name,p.name as photographer_name,r.name as room_name
      from bookings b join users u on u.id=b.customer_id left join studio_resources m on m.id=b.makeup_id
      join studio_resources p on p.id=b.photographer_id join studio_resources r on r.id=b.room_id
      where ($1='admin' or b.customer_id=$2)
      and ($3::text is null or b.status=$3) order by b.updated_at desc,b.id`,
      [req.user.role, req.user.id, req.valid.query.status || null],
    );
    res.json(rows.map(view));
  },
);
async function detail(client, id, user) {
  const { rows } = await client.query(
    `select b.*,u.name as customer_name,m.name as makeup_name,p.name as photographer_name,r.name as room_name
    from bookings b join users u on u.id=b.customer_id left join studio_resources m on m.id=b.makeup_id
    join studio_resources p on p.id=b.photographer_id join studio_resources r on r.id=b.room_id
    where b.id=$1 and ($2='admin' or b.customer_id=$3)`,
    [id, user.role, user.id],
  );
  const row = rows[0];
  if (!row) throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy booking.');
  return {
    ...view(row),
    conversationId: row.conversation_id,
    proposalId: row.proposal_id,
    createdAt: new Date(row.created_at).toISOString(),
    ...(user.role === 'admin' ? { finalFileUrl: row.final_file_url } : {}),
  };
}
const bookingId = validateParams({ bookingId: { type: 'string', required: true, minLength: 1, maxLength: 64 } });
router.post(
  '/bookings',
  requireAuth,
  requireRole('admin'),
  validateQuery({}),
  validateBody({
    conversationId: { type: 'string', required: true, minLength: 1, maxLength: 64 },
    proposalId: { type: 'string', required: true, minLength: 1, maxLength: 64 },
  }),
  async (req, res) => {
    res.status(201).json(
      await db.tx(async (client) => {
        const id = await createBooking(client, req.valid.body.conversationId, req.valid.body.proposalId);
        return detail(client, id, req.user);
      }),
    );
  },
);
router.get(
  '/bookings/:bookingId',
  requireAuth,
  requireRole('admin', 'customer'),
  validateParams({ bookingId: { type: 'string', required: true, minLength: 1, maxLength: 64 } }),
  validateQuery({}),
  async (req, res) => {
    res.json(await detail(db, req.params.bookingId, req.user));
  },
);
router.patch(
  '/bookings/:bookingId/schedule',
  requireAuth,
  requireRole('admin'),
  bookingId,
  validateQuery({}),
  validateBody({ schedule: { type: 'object', required: true } }),
  async (req, res) => {
    res.json(
      await db.tx(async (client) => {
        await rescheduleBooking(client, req.params.bookingId, req.valid.body.schedule);
        return detail(client, req.params.bookingId, req.user);
      }),
    );
  },
);
router.post(
  '/bookings/:bookingId/cancel',
  requireAuth,
  requireRole('admin'),
  bookingId,
  validateQuery({}),
  validateBody({}),
  async (req, res) => {
    res.json(
      await db.tx(async (client) => {
        await cancelPendingBooking(client, req.params.bookingId);
        return detail(client, req.params.bookingId, req.user);
      }),
    );
  },
);
router.patch(
  '/bookings/:bookingId/final-link',
  requireAuth,
  requireRole('admin'),
  bookingId,
  validateQuery({}),
  validateBody({ finalFileUrl: { type: 'string', required: true, trim: true, minLength: 1, maxLength: 2048 } }),
  async (req, res) => {
    res.json(
      await db.tx(async (client) => {
        await saveFinalLink(client, req.params.bookingId, req.valid.body.finalFileUrl);
        return detail(client, req.params.bookingId, req.user);
      }),
    );
  },
);
module.exports = router;
