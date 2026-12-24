'use strict';
// Helpers for the PA#4 payment, job and photo tests (#35). Not a test file.
// Fixtures assumed from docs/api (bookings seed by Nguyen, #34): Linh owns GS-1024 (pending_deposit, 540000 deposit,
// 1260000 balance); customer2 owns nothing. Staff: tuan = shoot photographer, mai = makeup, staff3 = unrelated.
const crypto = require('node:crypto');

const SECRET = process.env.VNP_HASH_SECRET || 'test-only-vnpay-secret';
process.env.VNP_HASH_SECRET = SECRET;
process.env.VNP_TMN_CODE = process.env.VNP_TMN_CODE || 'TESTTMN1';
process.env.VNP_URL = process.env.VNP_URL || 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html';
process.env.VNP_RETURN_URL = process.env.VNP_RETURN_URL || 'http://localhost:4173/payments/result';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-only-value-for-payment-tests';

// VNPay signature: sort keys, join as key=urlencoded(value) with &, HMAC-SHA512 hex (vnp_SecureHash excluded).
function sign(params, secret = SECRET) {
  const data = Object.keys(params)
    .filter((k) => k !== 'vnp_SecureHash' && k !== 'vnp_SecureHashType')
    .sort()
    .map((k) => `${k}=${encodeURIComponent(params[k]).replace(/%20/g, '+')}`)
    .join('&');
  return crypto.createHmac('sha512', secret).update(Buffer.from(data, 'utf-8')).digest('hex');
}

// What the browser brings back from the sandbox page, signed like VNPay would.
function gatewayResult(payment, { code = '00', amount = payment.amount * 100, secret = SECRET, extra = {} } = {}) {
  const params = {
    vnp_Amount: String(amount),
    vnp_BankCode: 'NCB',
    vnp_ResponseCode: code,
    vnp_TmnCode: process.env.VNP_TMN_CODE,
    vnp_TransactionNo: '14000001',
    vnp_TransactionStatus: code,
    vnp_TxnRef: payment.id,
    ...extra,
  };
  params.vnp_SecureHash = sign(params, secret);
  return params;
}

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

async function upload(token, jobId, { bytes = PNG, filename = 'preview.png', type = 'image/png' } = {}) {
  const form = new FormData();
  form.append('file', new Blob([bytes], { type }), filename);
  const { startAppUrl } = module.exports;
  const res = await fetch(`${startAppUrl()}/api/jobs/${jobId}/previews`, {
    method: 'POST',
    headers: token ? { authorization: `Bearer ${token}` } : {},
    body: form,
  });
  const text = await res.text();
  let body = null;
  try {
    body = JSON.parse(text);
  } catch {
    body = text;
  }
  return { status: res.status, body };
}

module.exports = {
  sign,
  gatewayResult,
  PNG,
  upload,
  SECRET,
  startAppUrl: () => {
    throw new Error('call setBaseUrl first');
  },
};
module.exports.setBaseUrl = (fn) => {
  module.exports.startAppUrl = fn;
};
