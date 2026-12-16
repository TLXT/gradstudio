'use strict';

// An error the client is allowed to see. The error handler turns it into the
// one envelope of docs/api/README.md: { error: { code, message, fieldErrors, ...extra } }.
class AppError extends Error {
  constructor(status, code, message, fieldErrors = {}, extra = {}) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
    this.extra = extra;
  }
}

module.exports = { AppError };
