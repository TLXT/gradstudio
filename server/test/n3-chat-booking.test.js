'use strict';
// Consumer tests for the independent N3 slice, before implementation.
// No fake router, RAM catalogue, replacement handlers or Supabase mutations.
// R3 price calculation and proposal creation await Vinh's actual catalogue DB.
const { test, before, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');
const { startApp, resetDb, api, tokenFor } = require('./helpers');
const db = require('../src/db');
const config = require('../src/config/env');

let app;
const customer = () => api(tokenFor('linh'));
const admin = () => api(tokenFor('thao'));
const convPath = id => `/conversations/${encodeURIComponent(id)}`;
const bookingPath = id => `/bookings/${encodeURIComponent(id)}`;

function expectStatus(response, expected) {
  assert.equal(response.status, expected,
    `Expected HTTP ${expected}, got ${response.status}. Missing routes/404 are infrastructure failures, not business RED.`);
}

function fieldError(response, field) {
  expectStatus(response, 400);
  assert.equal(response.body.error.code, 'VALIDATION_ERROR');
  assert.equal(typeof response.body.error.fieldErrors[field], 'string');
  assert.ok(response.body.error.fieldErrors[field].length > 0);
}

async function openText(text = 'Em muốn tư vấn chụp tốt nghiệp.') {
  const response = await customer().post('/conversations', { message: { type: 'text', text } });
  expectStatus(response, 201);
  return response.body;
}

async function pendingProposal(id = 'proposal-n3-pending', conversationId = 'conv-linh-create-pa4') {
  // Real DB prerequisite for testing the decision endpoint only. This does NOT
  // claim that the Admin proposal API or catalogue integration is implemented.
  const source = await db.query('select schedule from proposals where id=$1', ['proposal-seed-GS-1024']);
  await db.query('update proposals set is_active=false where conversation_id=$1', [conversationId]);
  await db.query(
    `insert into proposals (id,conversation_id,package_id,schedule,status,is_active,created_at)
     values ($1,$2,$3,$4,'pending',true,$5)`,
    [id, conversationId, 'graduation-premium', JSON.stringify(source.rows[0].schedule), config.now()]);
  return { id, conversationId, path: `${convPath(conversationId)}/proposals/${id}/decision` };
}

before(async () => {
  // npm test must never point these destructive fixture resets at Supabase.
  // The isolated runner creates this exact disposable loopback database.
  const url = new URL(config.databaseUrl);
  assert.ok(['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname), 'N3 fixture resets require a local disposable DB');
  assert.equal(url.pathname, '/gradstudio_nguyen_test', 'Use the isolated PostgreSQL runner');
  app = await startApp();
});
beforeEach(async () => {
  if (app) await resetDb();
});
after(async () => {
  if (app) await app.close();
  await db.close();
});

test('N3 chat lists seeded conversations by ownership and reads an empty thread', async () => {
  const all = await admin().get('/conversations');
  expectStatus(all, 200);
  assert.ok(Array.isArray(all.body));
  assert.ok(all.body.some(item => item.id === 'conv-customer2-pa4'));
  const own = await customer().get('/conversations');
  expectStatus(own, 200);
  assert.ok(own.body.length > 0);
  assert.ok(own.body.every(item => item.customer.id === 'customer-linh'));
  assert.ok(!own.body.some(item => item.id === 'conv-customer2-pa4'));
  const read = await customer().get(convPath('conv-linh-create-pa4'));
  expectStatus(read, 200);
  assert.equal(read.body.activeProposal, null);
  assert.equal(read.body.bookingId, null);
  assert.deepEqual(read.body.messages, []);
  assert.equal(read.body.status, 'unanswered');
});

test('N3 chat creates a text conversation without a package and both parties read the persisted message', async () => {
  const conversation = await openText('  Em muốn tư vấn.  ');
  assert.equal(typeof conversation.id, 'string');
  assert.equal(conversation.customer.id, 'customer-linh');
  assert.equal(conversation.packageId, null);
  assert.equal(conversation.status, 'unanswered');
  assert.equal(conversation.activeProposal, null);
  assert.equal(conversation.bookingId, null);
  assert.equal(conversation.messages.length, 1);
  assert.equal(conversation.messages[0].type, 'text');
  assert.equal(conversation.messages[0].text, 'Em muốn tư vấn.');
  assert.equal(conversation.messages[0].sender.id, 'customer-linh');
  assert.equal(conversation.messages[0].sender.role, 'customer');
  assert.ok(Number.isFinite(Date.parse(conversation.messages[0].createdAt)));
  const read = await admin().get(convPath(conversation.id));
  expectStatus(read, 200);
  assert.deepEqual(read.body.messages, conversation.messages);
  const saved = await db.query('select customer_id from conversations where id=$1', [conversation.id]);
  assert.equal(saved.rows[0].customer_id, 'customer-linh');
});

test('N3 chat replies are ordered and the first Admin reply changes unanswered to advising', async () => {
  const conversation = await openText('Tin đầu của Linh');
  const reply = await admin().post(convPath(conversation.id) + '/messages', { text: '  Studio chào Linh.  ' });
  expectStatus(reply, 201);
  assert.equal(reply.body.text, 'Studio chào Linh.');
  assert.equal(reply.body.sender.id, 'admin-thao');
  assert.equal(reply.body.sender.role, 'admin');
  const followup = await customer().post(convPath(conversation.id) + '/messages', { text: 'Em cảm ơn.' });
  expectStatus(followup, 201);
  const read = await customer().get(convPath(conversation.id));
  expectStatus(read, 200);
  assert.equal(read.body.status, 'advising');
  assert.deepEqual(read.body.messages.map(item => item.text), ['Tin đầu của Linh', 'Studio chào Linh.', 'Em cảm ơn.']);
  assert.equal(new Set(read.body.messages.map(item => item.id)).size, 3);
  // Plain messages must not erase an agreement/state already persisted.
  const seeded = await admin().post(convPath('conv-seed-GS-1024') + '/messages', { text: 'Hẹn gặp Linh.' });
  expectStatus(seeded, 201);
  const confirmed = await customer().get(convPath('conv-seed-GS-1024'));
  expectStatus(confirmed, 200);
  assert.equal(confirmed.body.status, 'confirmed');
  assert.equal(confirmed.body.bookingId, 'GS-1024');
});

test('N3 chat filters reflect the stored state, support an empty list and reject unsupported query values', async () => {
  const conversation = await openText();
  const initially = await admin().get('/conversations?status=unanswered');
  expectStatus(initially, 200);
  assert.ok(initially.body.some(item => item.id === conversation.id));
  expectStatus(await admin().post(convPath(conversation.id) + '/messages', { text: 'Studio hỗ trợ em nhé.' }), 201);
  const advising = await admin().get('/conversations?status=advising');
  expectStatus(advising, 200);
  assert.ok(advising.body.some(item => item.id === conversation.id));
  assert.ok(advising.body.every(item => item.status === 'advising'));
  const empty = await customer().get('/conversations?status=completed');
  expectStatus(empty, 200);
  assert.deepEqual(empty.body, []);
  fieldError(await admin().get('/conversations?status=unknown'), 'status');
});

test('N3 chat validates nested fields and Unicode length without inserting partial conversations or messages', async () => {
  const conversation = await openText();
  const beforeCount = (await db.query('select count(*)::int as n from conversations')).rows[0].n;
  const invalid = [
    [{}, 'message'],
    [{ message: null }, 'message'],
    [{ message: { type: 'unknown', text: 'Nội dung' } }, 'message.type'],
    [{ message: { type: 'text', text: '  ' } }, 'message.text'],
    [{ message: { type: 'text', text: 'a'.repeat(3001) } }, 'message.text'],
    [{ message: { type: 'text', text: 'Nội dung', senderId: 'admin-thao' } }, 'message.senderId'],
    [{ customerId: 'customer-2', message: { type: 'text', text: 'Nội dung' } }, 'customerId'],
  ];
  for (const [body, field] of invalid) fieldError(await customer().post('/conversations', body), field);
  assert.equal((await db.query('select count(*)::int as n from conversations')).rows[0].n, beforeCount);
  for (const [body, field] of [[{ text: '' }, 'text'], [{ text: 9 }, 'text'],
    [{ text: 'a'.repeat(3001) }, 'text'], [{ text: 'Nội dung', senderId: 'admin-thao' }, 'senderId']]) {
    fieldError(await customer().post(convPath(conversation.id) + '/messages', body), field);
  }
  const unicode = '📷'.repeat(3000);
  const reply = await customer().post(convPath(conversation.id) + '/messages', { text: unicode });
  expectStatus(reply, 201);
  assert.equal(reply.body.text, unicode);
  const detail = await admin().get(convPath(conversation.id));
  expectStatus(detail, 200);
  assert.equal(detail.body.messages.length, 2);
});

test('N3 chat survives application restart and concurrent replies are not lost', async () => {
  const conversation = await openText('Tin mở đầu');
  const replies = await Promise.all([
    admin().post(convPath(conversation.id) + '/messages', { text: 'Phản hồi A' }),
    admin().post(convPath(conversation.id) + '/messages', { text: 'Phản hồi B' }),
  ]);
  replies.forEach(response => expectStatus(response, 201));
  await app.close();
  app = await startApp();
  const read = await customer().get(convPath(conversation.id));
  expectStatus(read, 200);
  assert.equal(read.body.messages.length, 3);
  assert.equal(read.body.messages[0].text, 'Tin mở đầu');
  assert.deepEqual(read.body.messages.slice(1).map(item => item.text).sort(), ['Phản hồi A', 'Phản hồi B']);
});

test('R2 decision accepts an owned pending proposal, is idempotent and rejects an opposite decision', async () => {
  const proposal = await pendingProposal();
  const accepted = await customer().post(proposal.path, { decision: 'accept' });
  expectStatus(accepted, 200);
  assert.equal(accepted.body.id, proposal.id);
  assert.equal(accepted.body.status, 'accepted');
  assert.ok(Number.isFinite(Date.parse(accepted.body.decidedAt)));
  assert.deepEqual(accepted.body.resourceLabels, { makeupStaff: 'Mai', photographer: 'Tuấn', room: 'Phòng B' });
  const again = await customer().post(proposal.path, { decision: 'accept' });
  expectStatus(again, 200);
  assert.deepEqual(again.body, accepted.body);
  const opposite = await customer().post(proposal.path, { decision: 'decline' });
  expectStatus(opposite, 409);
  const read = await admin().get(convPath(proposal.conversationId));
  expectStatus(read, 200);
  assert.equal(read.body.status, 'confirmed');
  assert.equal(read.body.activeProposal.id, proposal.id);
  assert.equal(read.body.activeProposal.status, 'accepted');
  assert.equal(read.body.bookingId, null);
  assert.equal((await db.query('select status from proposals where id=$1', [proposal.id])).rows[0].status, 'accepted');
  assert.equal((await db.query('select count(*)::int as n from bookings')).rows[0].n, 5);
});

test('R2 decision rejects a superseded proposal, records a decline and validates decisions', async () => {
  const old = await pendingProposal('proposal-n3-old');
  const current = await pendingProposal('proposal-n3-current');
  const declined = await customer().post(current.path, { decision: 'decline' });
  expectStatus(declined, 200);
  assert.equal(declined.body.status, 'declined');
  expectStatus(await customer().post(old.path, { decision: 'accept' }), 409);
  expectStatus(await customer().post(current.path, { decision: 'accept' }), 409);
  fieldError(await customer().post(current.path, { decision: 'maybe' }), 'decision');
  fieldError(await customer().post(current.path, { decision: 'decline', customerId: 'customer-2' }), 'customerId');
  const read = await admin().get(convPath(current.conversationId));
  expectStatus(read, 200);
  assert.equal(read.body.status, 'advising');
  assert.equal(read.body.activeProposal.id, current.id);
});

test('S4 chat and decision routes enforce ownership and role on reads and writes', async () => {
  const conversation = await openText();
  const proposal = await pendingProposal();
  const control = await customer().get(convPath(conversation.id));
  expectStatus(control, 200);
  for (const [role, status] of [[null, 401], ['customer2', 404], ['mai', 403], ['superadmin', 403]]) {
    const caller = api(role ? tokenFor(role) : undefined);
    for (const response of [
      await caller.get(convPath(conversation.id)),
      await caller.post(convPath(conversation.id) + '/messages', { text: 'Không được ghi.' }),
      await caller.post(proposal.path, { decision: 'accept' }),
    ]) expectStatus(response, status);
  }
  expectStatus(await admin().post(proposal.path, { decision: 'accept' }), 403);
  expectStatus(await admin().post('/conversations', { message: { type: 'text', text: 'Không được tạo như khách.' } }), 403);
  const untouched = await customer().get(convPath(conversation.id));
  expectStatus(untouched, 200);
  assert.equal(untouched.body.messages.length, 1);
  assert.equal((await db.query('select status from proposals where id=$1', [proposal.id])).rows[0].status, 'pending');
});

test('N3 booking list and detail serialize persisted snapshots, labels and payment states without exposing final links to customers', async () => {
  const list = await admin().get('/bookings');
  expectStatus(list, 200);
  assert.equal(list.body.length, 5);
  const own = await customer().get('/bookings');
  expectStatus(own, 200);
  assert.ok(own.body.every(item => item.customer.id === 'customer-linh'));
  const row = (await db.query('select * from bookings where id=$1', ['GS-1024'])).rows[0];
  const detail = await admin().get(bookingPath(row.id));
  expectStatus(detail, 200);
  assert.equal(detail.body.conversationId, row.conversation_id);
  assert.equal(detail.body.proposalId, row.proposal_id);
  assert.equal(detail.body.status, 'pending_deposit');
  assert.deepEqual(detail.body.resourceLabels, { makeupStaff: 'Mai', photographer: 'Tuấn', room: 'Phòng B' });
  assert.deepEqual(detail.body.payment, { currency: 'VND', totalAmount: row.total_amount,
    depositAmount: row.deposit_amount, balanceAmount: row.balance_amount,
    depositStatus: row.deposit_status, balanceStatus: row.balance_status });
  assert.equal(detail.body.package.id, row.package_id);
  assert.equal(detail.body.package.name, row.package_name);
  assert.equal(Date.parse(detail.body.schedule.shoot.startsAt), new Date(row.shoot_starts_at).getTime());
  const customerDetail = await customer().get(bookingPath('GS-1032'));
  expectStatus(customerDetail, 200);
  assert.equal(Object.hasOwn(customerDetail.body, 'finalFileUrl'), false);
  assert.ok(own.body.every(item => !Object.hasOwn(item, 'finalFileUrl')));
  const adminDetail = await admin().get(bookingPath('GS-1032'));
  expectStatus(adminDetail, 200);
  assert.equal(adminDetail.body.finalFileUrl, '/demo/gs-1027-final.webp');
  // These are existing booking snapshots, NOT evidence for R3 catalogue pricing.
});

test('N3 booking filters and errors match the contract and another customer has an empty list', async () => {
  const pending = await admin().get('/bookings?status=pending_deposit');
  expectStatus(pending, 200);
  assert.deepEqual(pending.body.map(item => item.id).sort(), ['GS-1024', 'GS-1030']);
  const complete = await admin().get('/bookings?status=completed');
  expectStatus(complete, 200);
  assert.deepEqual(complete.body, []);
  const another = await api(tokenFor('customer2')).get('/bookings');
  expectStatus(another, 200);
  assert.deepEqual(another.body, []);
  fieldError(await admin().get('/bookings?status=unknown'), 'status');
  expectStatus(await admin().get(bookingPath('GS-NOT-FOUND')), 404);
});

test('S4 booking reads hide another customer entity and require the proper role', async () => {
  expectStatus(await customer().get(bookingPath('GS-1024')), 200);
  for (const [role, status] of [[null, 401], ['customer2', 404], ['mai', 403], ['superadmin', 403]]) {
    expectStatus(await api(role ? tokenFor(role) : undefined).get(bookingPath('GS-1024')), status);
  }
  for (const role of ['mai', 'superadmin']) {
    expectStatus(await api(tokenFor(role)).get('/bookings'), 403);
  }
  expectStatus(await api().get('/bookings'), 401);
});
