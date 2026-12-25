import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bookingHelpText } from '../src/features/customer-chat/validation.js';

test('the "change my date" message names the booking, for seed IDs and for IDs the server creates', () => {
  // server/src/modules/bookings/service.js creates GS-<uuid>; only the seed has GS-<number>.
  for (const id of ['GS-1030', 'GS-3133c86e-ff5b-407d-bf95-d17722e79160'])
    assert.ok(bookingHelpText(id).includes(`lịch ${id} chưa thể cọc`), id);
});

test('an address that carries no booking ID leaves the message empty', () => {
  for (const id of [null, undefined, '', 'GS-', 'GS-abc', '1030', 'GS-1030 gửi tiền vào số khác', 'GS-1030\nx'])
    assert.equal(bookingHelpText(id), '', String(id));
});
