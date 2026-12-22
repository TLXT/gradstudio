'use strict';
// Post-implementation verification of existing feature consumers, not RED/TDD.
// No React rendering, catalogue substitute, proposal creation or peer adapters.
const { test, before, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { startApp, resetDb, tokenFor } = require('../../../server/test/helpers');
const config = require('../../../server/src/config/env');
const db = require('../../../server/src/db');
let app;
let modules;
const load = name => import(pathToFileURL(path.resolve(__dirname, '../../../client/src', name)).href);
before(async () => {
  const url = new URL(config.databaseUrl);
  assert.equal(url.hostname, '127.0.0.1');
  assert.equal(url.pathname, '/gradstudio_nguyen_test');
  modules = await Promise.all(['api/client.js', 'features/customer-chat/api.js',
    'features/admin-conversations/api.js', 'features/admin-scheduling/api.js',
    'features/admin-bookings/api.js'].map(load));
  app = await startApp();
});
beforeEach(async () => { await resetDb(); });
after(async () => { if (app) await app.close(); await db.close(); });
function frontend(role) {
  const client = modules[0].createApiClient({ fetchImpl: (url, options) => fetch(new URL(url, app.baseUrl), options) });
  client.setAuthHandlers({ getToken: () => tokenFor(role), onUnauthorized: () => {} });
  return { client, chat: modules[1].createChatApi(client),
    conversations: modules[2].createConversationApi(client.request),
    scheduling: modules[3].createSchedulingApi(client.request), bookings: modules[4].createBookingApi(client.request) };
}
const schedule = (day = '30', makeup = '13:00', shoot = '14:00', end = '16:00') => ({
  makeup: { staffId: 'staff-mai', startsAt: `2026-10-${day}T${makeup}:00+07:00`, endsAt: `2026-10-${day}T${shoot}:00+07:00` },
  shoot: { staffId: 'staff-tuan', roomId: 'room-b', startsAt: `2026-10-${day}T${shoot}:00+07:00`, endsAt: `2026-10-${day}T${end}:00+07:00` },
});
const apiError = status => error => error instanceof modules[0].ApiError && error.status === status;

test('N7 customer and Admin chat consumers read the same persisted text thread and enforce ownership', async () => {
  const customer = frontend('linh');
  const admin = frontend('thao');
  const created = await customer.chat.create({ message: { type: 'text', text: 'Tôi muốn tư vấn lịch chụp.' } });
  assert.equal(created.packageId, null);
  assert.equal(created.activeProposal, null);
  assert.equal(created.messages[0].text, 'Tôi muốn tư vấn lịch chụp.');
  assert.ok((await customer.chat.list()).some(item => item.id === created.id));
  await admin.conversations.reply(created.id, 'Studio đã nhận yêu cầu của bạn.');
  const sent = await customer.chat.send(created.id, '  Cảm ơn studio.  ');
  assert.equal(sent.text, 'Cảm ơn studio.');
  const detail = await customer.chat.detail(created.id);
  assert.equal(detail.status, 'advising');
  assert.deepEqual(detail.messages.map(item => item.text), [
    'Tôi muốn tư vấn lịch chụp.', 'Studio đã nhận yêu cầu của bạn.', 'Cảm ơn studio.',
  ]);
  const adminDetail = await admin.conversations.read(`/api/conversations/${created.id}`);
  assert.deepEqual(adminDetail.messages, detail.messages);
  await assert.rejects(frontend('customer2').chat.detail(created.id), apiError(404));
});

test('N7 scheduling consumer reads resources, free/conflicting checks and structured field errors', async () => {
  const admin = frontend('thao');
  const roster = await admin.scheduling.read(modules[3].resourcesPath('2026-10-24'));
  assert.ok(roster.makeupStaff.some(item => item.id === 'staff-mai' && item.name === 'Mai'));
  const free = await admin.scheduling.check(schedule());
  assert.equal(free.available, true);
  assert.deepEqual(free.conflicts, []);
  const clash = await admin.scheduling.check(schedule('24', '08:00', '09:00', '11:00'));
  assert.equal(clash.available, false);
  assert.ok(clash.conflicts.some(item => item.resourceId === 'staff-mai'));
  await assert.rejects(admin.scheduling.check({ makeup: null, shoot: {} }), error =>
    apiError(400)(error) && Object.keys(error.fieldErrors).some(key => key.startsWith('schedule.shoot.')));
  await assert.rejects(frontend('linh').scheduling.check(schedule()), apiError(403));
});

test('N7 booking consumer reschedules and cancels pending booking and saves a ready final link', async () => {
  const admin = frontend('thao');
  const customer = frontend('linh');
  const changed = await admin.bookings.reschedule('GS-1024', schedule());
  assert.equal(changed.status, 'pending_deposit');
  const read = await customer.bookings.read(modules[4].bookingPath('GS-1024'));
  assert.deepEqual(read.schedule, changed.schedule);
  const cancelled = await admin.bookings.cancel('GS-1024');
  assert.equal(cancelled.status, 'cancelled');
  await assert.rejects(admin.bookings.cancel('GS-1024'), apiError(409));
  const linked = await admin.bookings.saveLink('GS-1032', '/demo/gs-1027-final.webp');
  assert.equal(linked.finalFileUrl, '/demo/gs-1027-final.webp');
  assert.equal(linked.status, 'booked');
  const customerRead = await customer.bookings.read(modules[4].bookingPath('GS-1032'));
  assert.equal(Object.hasOwn(customerRead, 'finalFileUrl'), false);
  await assert.rejects(customer.bookings.cancel('GS-1031'), apiError(403));
  await assert.rejects(frontend('customer2').bookings.read(modules[4].bookingPath('GS-1032')), apiError(404));
});
