'use strict';
// The only module that reads process.env. Everything else imports `config`.
// A .env file is loaded by Node itself (see the "start", "seed" and "test"
// scripts in package.json: --env-file-if-exists=.env), not by this module.

function fail(message) {
  process.stderr.write(`Configuration error: ${message}\n`);
  process.exit(1);
}

const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret || jwtSecret.trim() === '') {
  fail('JWT_SECRET is not set. Copy .env.example to .env and set JWT_SECRET to a long random string.');
}

const port = Number.parseInt(process.env.PORT || '3001', 10);
if (!Number.isInteger(port) || port < 0 || port > 65535) {
  fail('PORT must be a number between 0 and 65535.');
}

const rawNow = process.env.APP_NOW;
if (rawNow && Number.isNaN(Date.parse(rawNow))) {
  fail('APP_NOW is not a valid date-time, for example 2026-10-23T14:00:00+07:00.');
}

const smtpPort = Number(process.env.SMTP_PORT || '1025');
if (!Number.isInteger(smtpPort) || smtpPort < 1 || smtpPort > 65535) {
  fail('SMTP_PORT must be an integer between 1 and 65535.');
}
const rawSmtpSecure = process.env.SMTP_SECURE;
if (rawSmtpSecure !== undefined && !['true', 'false'].includes(rawSmtpSecure)) {
  fail('SMTP_SECURE must be true or false.');
}

const config = Object.freeze({
  port,
  databaseUrl: process.env.DATABASE_URL || '',
  jwtSecret,
  // CORS_ORIGIN: one or more origins separated by commas; empty means no origin is allowed.
  corsOrigins: (process.env.CORS_ORIGIN || '')
    .split(',')
    .map((o) => o.trim())
    .filter((o) => o !== ''),
  uploadDir: process.env.UPLOAD_DIR || './uploads',
  // VNPay sandbox (R8). Not required at boot: the payment module refuses to start a payment when these are empty.
  // The hash secret has no fallback (S2): unset stays undefined, and vnpay.sign() refuses to sign without it.
  vnpay: Object.freeze({
    tmnCode: process.env.VNP_TMN_CODE || '',
    hashSecret: process.env.VNP_HASH_SECRET,
    url: process.env.VNP_URL || 'https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html',
    returnUrl: process.env.VNP_RETURN_URL || '',
  }),
  // SMTP is configured here only. Worker code must never print this object,
  // because it includes credentials. No SMTP connection is opened at boot.
  smtp: Object.freeze({
    host: process.env.SMTP_HOST || 'localhost',
    port: smtpPort,
    secure: rawSmtpSecure === undefined ? smtpPort === 465 : rawSmtpSecure === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS,
    from: process.env.MAIL_FROM || 'GradStudio <no-reply@gradstudio.test>',
  }),
  // "Today" for the app: APP_NOW when set (the brief's story is in October 2026), else the real clock.
  now: () => (rawNow ? new Date(rawNow) : new Date()),
});

module.exports = config;
