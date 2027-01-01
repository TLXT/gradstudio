import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { dirname } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

// Vite compiles the JSX, so the tests render the component the Admin page uses.
let vite;
let Message;
before(async () => {
  vite = await createServer({
    root: dirname(import.meta.dirname),
    appType: 'custom',
    logLevel: 'error',
    optimizeDeps: { noDiscovery: true },
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  });
  ({ Message } = await vite.ssrLoadModule('/src/features/conversations/thread.jsx'));
});
after(() => vite?.close());

const textOf = (message, catalogue) =>
  renderToStaticMarkup(createElement(Message, { message, catalogue })).replace(/<[^>]+>/g, ' ');
const sent = { id: 'm1', sender: { name: 'Linh', role: 'customer' }, createdAt: '2026-10-20T09:00:00+07:00' };
const request = {
  ...sent,
  type: 'booking_request',
  request: {
    shootTypeId: 'graduation-individual',
    preferredDate: '2026-10-25',
    preferredTime: '08:00',
    extraIds: ['makeup', 'extra-costume'],
  },
};
// Names that appear nowhere in the client, so only the catalogue can supply them.
const catalogue = {
  shootTypes: [{ id: 'graduation-individual', name: 'Loại chụp từ danh mục' }],
  extras: [
    { id: 'makeup', name: 'Trang điểm từ danh mục' },
    { id: 'extra-costume', name: 'Trang phục từ danh mục' },
  ],
};

test('Admin reads the extras of a request by their catalogue names', () => {
  const text = textOf(request, catalogue);
  assert.match(text, /Dịch vụ thêm: Trang điểm từ danh mục, Trang phục từ danh mục/);
  assert.doesNotMatch(text, /extra-costume/);
});

test('Admin reads the shoot type of a request by its catalogue name', () => {
  assert.match(textOf(request, catalogue), /Loại buổi chụp: Loại chụp từ danh mục/);
});

test('messages stay readable while the catalogue is missing', () => {
  assert.match(textOf({ ...sent, type: 'text', text: 'Em muốn hỏi lịch' }, null), /Em muốn hỏi lịch/);
  const text = textOf(request, null);
  assert.match(text, /Yêu cầu chụp ngày 2026-10-25, lúc 08:00/);
  assert.match(text, /extra-costume/);
});
