'use strict';
// CORS (docs/api/README.md, section "CORS"): only the origins listed in CORS_ORIGIN are answered.
// The Origin of the request is compared with that list, character for character, and never copied
// into the answer unless it is on the list. No "*", no credentials.
const config = require('../config/env');

const METHODS = 'GET, POST, PUT, PATCH, DELETE';
const HEADERS = 'Authorization, Content-Type';
const MAX_AGE_SECONDS = '600';

function corsAllowList({ origins = config.corsOrigins } = {}) {
  const allowed = new Set(origins);
  return (req, res, next) => {
    const origin = req.get('Origin');
    res.vary('Origin');
    if (origin === undefined || !allowed.has(origin)) return next();

    res.set('Access-Control-Allow-Origin', origin);
    const isPreflight = req.method === 'OPTIONS' && req.get('Access-Control-Request-Method') !== undefined;
    if (!isPreflight) return next();

    res.set('Access-Control-Allow-Methods', METHODS);
    res.set('Access-Control-Allow-Headers', HEADERS);
    res.set('Access-Control-Max-Age', MAX_AGE_SECONDS);
    return res.status(204).end();
  };
}

module.exports = { corsAllowList };
