'use strict';
// VNPay sandbox: build the signed payment URL and verify the result the browser brings back (R8).
// The result is trusted only if its HMAC-SHA512 signature matches, so no webhook (and no internet) is needed.
// Contract: docs/api/06-payments.md "## Changes" 18/12/2026.
const crypto = require('node:crypto');
const config = require('../../config/env');

// vnp_ keys sorted, values URL-encoded with + for spaces, joined with &. The signature fields are left out.
function canonical(params) {
  return Object.keys(params)
    .filter((k) => k !== 'vnp_SecureHash' && k !== 'vnp_SecureHashType')
    .sort()
    .map((k) => `${k}=${encodeURIComponent(params[k]).replace(/%20/g, '+')}`)
    .join('&');
}

function sign(params, secret = config.vnpay.hashSecret) {
  if (!secret) throw new Error('VNP_HASH_SECRET is not set.');
  return crypto
    .createHmac('sha512', secret)
    .update(Buffer.from(canonical(params), 'utf-8'))
    .digest('hex');
}

// yyyyMMddHHmmss in Vietnam time (UTC+7), the format VNPay expects.
function vnpDate(date) {
  const local = new Date(date.getTime() + 7 * 3600 * 1000);
  return local.toISOString().replace(/[-:T]/g, '').slice(0, 14);
}

// vnp_TxnRef: the session id plus a random tail. VNPay refuses a reference that was already paid, and session ids
// repeat after a reseed, so the id alone is not enough. Contract: docs/api/06-payments.md 23/12/2026.
const newTxnRef = (paymentId) => `${paymentId}-${crypto.randomBytes(6).toString('hex')}`;

// The bare id is also accepted: links made before the random tail was added carry it.
function isRefOf(ref, paymentId) {
  if (typeof ref !== 'string' || !ref.startsWith(paymentId)) return false;
  return /^(-[0-9a-f]{12})?$/.test(ref.slice(paymentId.length));
}

// The reference of a stored link that can still be paid, else undefined. Reusing it keeps one session to one VNPay
// transaction, so two open tabs cannot charge the customer twice.
function payableTxnRef(gatewayUrl, now = new Date()) {
  if (!URL.canParse(gatewayUrl)) return undefined;
  const q = new URL(gatewayUrl).searchParams;
  return (q.get('vnp_ExpireDate') ?? '') > vnpDate(now) ? (q.get('vnp_TxnRef') ?? undefined) : undefined;
}

// amount is whole VND from the booking; VNPay wants it x100.
// now is the real clock, not APP_NOW: VNPay rejects a session created months ago as expired.
// A link is payable for PAY_WINDOW after it is made, so the route signs a new one each time the customer starts.
const PAY_WINDOW = 15 * 60 * 1000;
function buildPaymentUrl({ paymentId, amount, txnRef = newTxnRef(paymentId), ip = '127.0.0.1', now = new Date() }) {
  const { tmnCode, url, returnUrl } = config.vnpay;
  if (!tmnCode || !url || !returnUrl) throw new Error('VNP_TMN_CODE, VNP_URL and VNP_RETURN_URL must be set.');
  if (!Number.isInteger(amount) || amount <= 0) throw new Error('amount must be a positive integer (VND).');
  const params = {
    vnp_Version: '2.1.0',
    vnp_Command: 'pay',
    vnp_TmnCode: tmnCode,
    vnp_Amount: String(amount * 100),
    vnp_CreateDate: vnpDate(now),
    vnp_CurrCode: 'VND',
    vnp_ExpireDate: vnpDate(new Date(now.getTime() + PAY_WINDOW)),
    vnp_IpAddr: ip,
    vnp_Locale: 'vn',
    vnp_OrderInfo: `Thanh toan ${paymentId}`,
    vnp_OrderType: 'other',
    vnp_ReturnUrl: `${returnUrl.replace(/\/+$/, '')}/${encodeURIComponent(paymentId)}`, // the result page of this session
    vnp_TxnRef: txnRef,
  };
  params.vnp_SecureHash = sign(params);
  return `${url}?${canonical(params)}&vnp_SecureHash=${params.vnp_SecureHash}`;
}

const safeEqual = (a, b) => {
  const x = Buffer.from(String(a), 'utf8');
  const y = Buffer.from(String(b), 'utf8');
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

// params: the vnp_* object from the return URL. expected: { paymentId, amount } from OUR database, never from the client.
// Returns { valid: false, reason } for anything that must not touch the payment (bad signature, other session, other amount),
// else { valid: true, success } where success means the bank approved it (code 00).
function verifyResult(params, { paymentId, amount }) {
  if (params === null || typeof params !== 'object' || Array.isArray(params)) return { valid: false, reason: 'shape' };
  const clean = {};
  for (const [k, v] of Object.entries(params)) {
    if (typeof v !== 'string') return { valid: false, reason: 'shape' };
    clean[k] = v;
  }
  if (!clean.vnp_SecureHash) return { valid: false, reason: 'missing_signature' };
  if (!safeEqual(sign(clean).toLowerCase(), clean.vnp_SecureHash.toLowerCase()))
    return { valid: false, reason: 'bad_signature' };
  if (!isRefOf(clean.vnp_TxnRef, paymentId)) return { valid: false, reason: 'wrong_payment' };
  if (clean.vnp_Amount !== String(amount * 100)) return { valid: false, reason: 'wrong_amount' };
  if (clean.vnp_TmnCode !== config.vnpay.tmnCode) return { valid: false, reason: 'wrong_merchant' };
  return { valid: true, success: clean.vnp_ResponseCode === '00' && clean.vnp_TransactionStatus === '00' };
}

module.exports = { sign, canonical, buildPaymentUrl, payableTxnRef, verifyResult, vnpDate };
