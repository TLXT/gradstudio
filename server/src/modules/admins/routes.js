'use strict';
const { randomUUID } = require('node:crypto');
const bcrypt = require('bcryptjs');
const router = require('express').Router();
const db = require('../../db');
const config = require('../../config/env');
const { AppError } = require('../../errors');
const { requireAuth, requireRole } = require('../../middleware/auth');
const { validateBody, validateQuery } = require('../../middleware/validate');

router.get('/admins', requireAuth, requireRole('superadmin'), validateQuery({}), async (req, res) => {
  const { rows } = await db.query('select id,name,email,role from users where role=$1 order by created_at,id', [
    'admin',
  ]);
  res.json(rows);
});

router.post(
  '/admins',
  requireAuth,
  requireRole('superadmin'),
  validateQuery({}),
  validateBody({
    name: { type: 'string', required: true, trim: true, minLength: 1, maxLength: 100 },
    email: { type: 'string', required: true, trim: true, maxLength: 254, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
    password: { type: 'string', required: true, minLength: 8, maxLength: 128 },
  }),
  async (req, res) => {
    const { name, email, password } = req.valid.body;
    const hash = await bcrypt.hash(password, 10);
    try {
      const { rows } = await db.query(
        `insert into users (id,name,email,password_hash,role,created_at) values ($1,$2,$3,$4,'admin',$5)
       returning id,name,email,role`,
        [`admin-${randomUUID()}`, name, email.toLowerCase(), hash, config.now()],
      );
      res.status(201).json(rows[0]);
    } catch (error) {
      if (error.code === '23505') {
        throw new AppError(409, 'CONFLICT', 'Email đã được sử dụng.', { email: 'Email đã có trong hệ thống.' });
      }
      throw error;
    }
  },
);

module.exports = router;
