'use strict';
// POST /api/auth/login and GET /api/auth/me (docs/api/01-auth.md).
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../../config/env');
const db = require('../../db');
const { AppError } = require('../../errors');
const { validateBody, validateQuery } = require('../../middleware/validate');
const { requireAuth } = require('../../middleware/auth');

const TOKEN_LIFETIME = '8h'; // contract: not more than 24 hours
// Compared when the e-mail is unknown, so that case takes as long as a wrong password.
const DUMMY_HASH = bcrypt.hashSync('no-such-user', 10);

const router = express.Router();

const publicUser = (row) => ({ id: row.id, name: row.name, email: row.email, role: row.role });

router.post(
  '/auth/login',
  validateBody({
    email: {
      type: 'string',
      required: true,
      trim: true,
      maxLength: 254,
      pattern: /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/,
      messages: {
        required: 'Vui lòng nhập email.',
        type: 'Email phải là chuỗi.',
        maxLength: 'Email không được vượt quá 254 ký tự.',
        pattern: 'Email không hợp lệ.',
      },
    },
    password: {
      type: 'string',
      required: true,
      maxLength: 128,
      messages: {
        required: 'Vui lòng nhập mật khẩu.',
        type: 'Mật khẩu phải là chuỗi.',
        maxLength: 'Mật khẩu không được vượt quá 128 ký tự.',
      },
    },
  }),
  async (req, res) => {
    const email = req.valid.body.email.toLowerCase();
    const { password } = req.valid.body;

    const { rows } = await db.query('select id, name, email, password_hash, role from users where email = $1', [email]);
    const user = rows[0];
    const matches = await bcrypt.compare(password, user ? user.password_hash : DUMMY_HASH);
    if (!user || !matches) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Email hoặc mật khẩu không đúng.');
    }

    const token = jwt.sign({ sub: user.id, role: user.role }, config.jwtSecret, {
      algorithm: 'HS256',
      expiresIn: TOKEN_LIFETIME,
    });
    res.json({ token, user: publicUser(user) });
  },
);

router.get('/auth/me', requireAuth, validateQuery({}), async (req, res) => {
  const { rows } = await db.query('select id, name, email, role from users where id = $1', [req.user.id]);
  res.json({ user: publicUser(rows[0]) });
});

module.exports = router;
