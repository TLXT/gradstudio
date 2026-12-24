'use strict';
// Unit tests for src/modules/payments/vnpay.js (R8). No database needed.
const { test } = require('node:test');
const assert = require('node:assert/strict');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-only-value-for-vnpay-tests';
process.env.VNP_TMN_CODE = 'TESTTMN1';
process.env.VNP_HASH_SECRET = 'test-only-vnpay-secret';
process.env.VNP_URL = 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html';
process.env.VNP_RETURN_URL = 'http://localhost:4173/payments/result';

const vnpay = require('../src/modules/payments/vnpay');
const ph = require('./pay-helpers'); // an independent signer: the two must agree

const payment = { id: 'pay-GS-1024-deposit-1', amount: 540000 };
const good = (opts) => ph.gatewayResult(payment, opts);

test('R8 vnpay: signing agrees with the independent test signer', () => {
  const p = { vnp_Amount: '100', vnp_OrderInfo: 'Thanh toan don 1', vnp_TxnRef: 'a b' };
  assert.equal(vnpay.sign(p), ph.sign(p));
});

test('R8 vnpay: the payment URL carries amount x100, the session id and a signature that verifies', () => {
  const url = new URL(
    vnpay.buildPaymentUrl({
      paymentId: payment.id,
      amount: payment.amount,
      now: new Date('2026-10-23T14:00:00+07:00'),
    }),
  );
  const q = Object.fromEntries(url.searchParams);
  assert.equal(url.origin + url.pathname, process.env.VNP_URL);
  assert.equal(q.vnp_Amount, '54000000');
  assert.match(q.vnp_TxnRef, /^pay-GS-1024-deposit-1-[0-9a-f]{12}$/);
  assert.equal(q.vnp_ReturnUrl, `${process.env.VNP_RETURN_URL}/${payment.id}`);
  assert.equal(q.vnp_CreateDate, '20261023140000');
  assert.equal(q.vnp_ExpireDate, '20261023141500', 'the link is payable for 15 minutes after it is made');
  assert.equal(q.vnp_SecureHash, ph.sign(q));
});

test('R8 vnpay: a correctly signed approved result verifies as success', () => {
  assert.deepEqual(vnpay.verifyResult(good(), { paymentId: payment.id, amount: payment.amount }), {
    valid: true,
    success: true,
  });
});

test('R8 vnpay: a signed refusal (customer cancelled, code 24) is valid but not a success', () => {
  assert.deepEqual(vnpay.verifyResult(good({ code: '24' }), { paymentId: payment.id, amount: payment.amount }), {
    valid: true,
    success: false,
  });
});

test('R8 vnpay: wrong secret, missing signature, other amount, other session and extra field are all invalid', () => {
  const expected = { paymentId: payment.id, amount: payment.amount };
  const reasons = (p) => vnpay.verifyResult(p, expected).reason;
  assert.equal(reasons(good({ secret: 'not-the-secret' })), 'bad_signature');
  const unsigned = good();
  delete unsigned.vnp_SecureHash;
  assert.equal(reasons(unsigned), 'missing_signature');
  assert.equal(reasons(good({ amount: 100 })), 'wrong_amount');
  assert.equal(reasons(ph.gatewayResult({ ...payment, id: 'pay-other' })), 'wrong_payment');
  for (const id of [
    'pay-GS-1024-deposit-10',
    'pay-GS-1024-deposit-10-0123456789ab',
    'pay-GS-1024-deposit-1-',
    'pay-GS-1024-deposit-1-xyz',
    'pay-GS-1024-deposit-1-0123456789ab-1',
  ]) {
    assert.equal(reasons(ph.gatewayResult({ ...payment, id })), 'wrong_payment', id);
  }
  assert.equal(
    reasons(ph.gatewayResult({ ...payment, id: 'pay-GS-1024-deposit-1-0123456789ab' })),
    undefined,
    'its own reference is accepted',
  );
  assert.equal(reasons({ ...good(), vnp_Extra: '1' }), 'bad_signature', 'adding a field breaks the signature');
  assert.equal(
    reasons({ ...good(), vnp_ResponseCode: '00', vnp_TransactionStatus: '02' }),
    'bad_signature',
    'editing a field breaks it',
  );
  assert.equal(reasons(null), 'shape');
  assert.equal(reasons({ ...good(), vnp_Amount: 5 }), 'shape');
});

test('R8 vnpay: the expected amount comes from the caller, so a result for a cheaper payment is not accepted', () => {
  assert.equal(
    vnpay.verifyResult(good({ amount: 100 }), { paymentId: payment.id, amount: payment.amount }).valid,
    false,
  );
});
