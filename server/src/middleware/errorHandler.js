'use strict';
const { AppError } = require('../errors');

const INTERNAL_MESSAGE = 'Không thể xử lý yêu cầu. Vui lòng thử lại.';

function envelope(code, message, fieldErrors = {}, extra = {}) {
  return { error: { code, message, fieldErrors, ...extra } };
}

// Allowed methods of a real path, read from the routers given to createApp.
// Only routes defined directly on those routers are known (no nested routers).
function allowedMethods(routers, subPath) {
  const methods = new Set();
  for (const router of routers) {
    for (const layer of router.stack || []) {
      if (layer.route && layer.match(subPath)) {
        for (const m of Object.keys(layer.route.methods)) methods.add(m.toUpperCase());
      }
    }
  }
  return [...methods];
}

// 404 for an unknown path, 405 (with Allow) for a known path with another method.
function notFoundHandler(routers) {
  return (req, res, next) => {
    const subPath = req.path.startsWith('/api') ? req.path.slice(4) || '/' : null;
    const allow = subPath ? allowedMethods(routers, subPath) : [];
    if (allow.length > 0) {
      res.set('Allow', allow.join(', '));
      return next(new AppError(405, 'METHOD_NOT_ALLOWED', 'Phương thức không được hỗ trợ cho đường dẫn này.'));
    }
    return next(new AppError(404, 'NOT_FOUND', 'Không tìm thấy đường dẫn.'));
  };
}

// The one error handler of the app. Never sends a stack trace or an internal message.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  let status;
  let body;
  if (err instanceof AppError) {
    status = err.status;
    body = envelope(err.code, err.message, err.fieldErrors, err.extra);
  } else if (err && err.type === 'entity.parse.failed') {
    status = 400;
    body = envelope('INVALID_JSON', 'Nội dung JSON không hợp lệ.');
  } else if (err && err.type === 'entity.too.large') {
    status = 413;
    body = envelope('PAYLOAD_TOO_LARGE', 'Nội dung gửi lên quá lớn (tối đa 64 KiB).');
  } else if (err && (err.type === 'charset.unsupported' || err.type === 'encoding.unsupported')) {
    status = 415;
    body = envelope('UNSUPPORTED_MEDIA_TYPE', 'Chỉ chấp nhận application/json.');
  } else if (err && Number.isInteger(err.status) && err.status >= 400 && err.status < 500) {
    status = 400;
    body = envelope('VALIDATION_ERROR', 'Yêu cầu không hợp lệ.');
  } else {
    status = 500;
    body = envelope('INTERNAL_ERROR', INTERNAL_MESSAGE);
    // Details go to the server log only, never to the client.
    process.stderr.write(
      `Unhandled error on ${req.method} ${req.originalUrl}: ${err && err.stack ? err.stack : err}\n`,
    );
  }
  return res.status(status).json(body);
}

module.exports = { errorHandler, notFoundHandler };
