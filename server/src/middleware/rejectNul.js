'use strict';
// PostgreSQL refuses NUL characters in text, which would be a 500. Refuse them here with 400
// (docs/api/README.md, "## Changes" 23/12/2026). No recursion: deeply nested JSON must not overflow.
const { AppError } = require('../errors');

// The dot path of the first string or key holding a NUL, or null. rootName is used when the root itself is bad.
function findNul(root, rootName) {
  const stack = [[root, '']];
  while (stack.length) {
    const [value, path] = stack.pop();
    if (typeof value === 'string') {
      if (value.includes('\u0000')) return path || rootName;
    } else if (value !== null && typeof value === 'object') {
      for (const [key, child] of Object.entries(value)) {
        if (key.includes('\u0000')) return path || rootName;
        stack.push([child, path ? `${path}.${key}` : key]);
      }
    }
  }
  return null;
}

function rejectNul(req, res, next) {
  const field = (req.originalUrl.includes('%00') && 'path') || findNul(req.body, 'body') || findNul(req.query, 'query');
  if (!field) return next();
  return next(
    new AppError(400, 'VALIDATION_ERROR', 'Dữ liệu không hợp lệ.', { [field]: 'Không được chứa ký tự NUL.' }),
  );
}

module.exports = { rejectNul };
