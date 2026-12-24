'use strict';
const express = require('express');
const { AppError } = require('./errors');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');
const { corsAllowList } = require('./middleware/cors');
const { rejectNul } = require('./middleware/rejectNul');

const JSON_LIMIT = '64kb'; // 64 KiB, docs/api/README.md (413)
// strict:false lets null/array/scalar bodies through the parser, so validateBody answers them with
// VALIDATION_ERROR on the key "body" (contract) instead of INVALID_JSON.

function noStore(req, res, next) {
  res.set('Cache-Control', 'no-store');
  next();
}

// A request that has a body must be JSON (415 otherwise). multipart/form-data is let through
// for the upload endpoints, which read it themselves.
function requireJsonBody(req, res, next) {
  const hasBody = req.headers['transfer-encoding'] !== undefined || Number(req.headers['content-length'] || 0) > 0;
  if (
    ['POST', 'PUT', 'PATCH'].includes(req.method) &&
    hasBody &&
    !req.is('application/json') &&
    !req.is('multipart/form-data')
  ) {
    return next(new AppError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Chỉ chấp nhận application/json.'));
  }
  return next();
}

function createApp({ routers = require('./routes') } = {}) {
  const app = express();
  app.disable('x-powered-by');

  app.use(
    '/api',
    corsAllowList(),
    noStore,
    requireJsonBody,
    express.json({ limit: JSON_LIMIT, strict: false }),
    rejectNul,
  );
  for (const router of routers) app.use('/api', router);

  app.use(notFoundHandler(routers));
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
