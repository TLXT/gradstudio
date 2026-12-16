'use strict';
const jwt = require('jsonwebtoken');
const config = require('../config/env');
const db = require('../db');
const { AppError } = require('../errors');

const unauthenticated = () => new AppError(401, 'UNAUTHENTICATED', 'Vui lòng đăng nhập.');

// Verifies "Authorization: Bearer <JWT>" (HS256 only) and sets req.user = { id, role }.
// The role comes from the verified token. The user must still exist.
async function requireAuth(req, res, next) {
  const match = /^Bearer (\S+)$/.exec(req.get('authorization') || '');
  if (!match) throw unauthenticated();

  let payload;
  try {
    payload = jwt.verify(match[1], config.jwtSecret, { algorithms: ['HS256'] });
  } catch {
    throw unauthenticated();
  }
  if (typeof payload.sub !== 'string' || typeof payload.role !== 'string') throw unauthenticated();

  const { rowCount } = await db.query('select 1 from users where id = $1', [payload.sub]);
  if (rowCount === 0) throw unauthenticated();

  req.user = { id: payload.sub, role: payload.role };
  next();
}

// Use after requireAuth: only the listed roles pass.
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) throw unauthenticated();
    if (!roles.includes(req.user.role)) {
      throw new AppError(403, 'FORBIDDEN', 'Bạn không có quyền thực hiện thao tác này.');
    }
    next();
  };
}

module.exports = { requireAuth, requireRole };
