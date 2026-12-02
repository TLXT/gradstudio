import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { createState, demo, dispatch } from './m02-test-fixture.mjs';

const [, , dependencyFolder, browserTarget, outputOrMode, validationFolder] = process.argv;
assert(dependencyFolder && browserTarget, [
  'Manual: node checks/pa3/nguyen/check-m02-ui.mjs <dependency-folder> --serve [normal|slow|error|empty]',
  'Automated: node checks/pa3/nguyen/check-m02-ui.mjs <dependency-folder> <chrome-exe> [screenshot-folder] [validation-folder]',
].join('\n'));
const manual = browserTarget === '--serve';
const previewMode = manual ? (outputOrMode ?? 'normal') : 'normal';
assert(['normal', 'slow', 'error', 'empty'].includes(previewMode), 'Preview mode must be normal, slow, error, or empty.');
const screenshotFolder = manual ? undefined : outputOrMode;
const requirePreview = createRequire(join(resolve(dependencyFolder), 'package.json'));
const { build } = requirePreview('esbuild');
const assets = new Map([
  ['/demo/gs-1027-final.webp', ['client/public/demo/gs-1027-final.webp', 'image/webp']],
  ['/fonts/Merriweather-Variable.ttf', ['assets/fonts/shared/Merriweather-Variable.ttf', 'font/ttf']],
  ['/fonts/BeVietnamPro-Regular.ttf', ['assets/fonts/shared/BeVietnamPro-Regular.ttf', 'font/ttf']],
  ['/fonts/BeVietnamPro-SemiBold.ttf', ['assets/fonts/shared/BeVietnamPro-SemiBold.ttf', 'font/ttf']],
]);

const previewEntry = `
  import React from 'react';
  import { createRoot } from 'react-dom/client';
  import { BrowserRouter, useRoutes } from 'react-router-dom';
  import { createM02Routes } from './client/src/features/m02/routes.jsx';
  const selectedRole = new URLSearchParams(location.search).get('role') === 'superadmin' ? 'superadmin' : 'admin';
  async function request(path, { method = 'GET', body, signal } = {}) {
    const headers = { Authorization: 'Bearer ' + (selectedRole === 'admin' ? 'thao' : 'superadmin') };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    const response = await fetch(path, { method, headers, signal, body: body === undefined ? undefined : JSON.stringify(body) });
    const data = await response.json();
    if (!response.ok) throw Object.assign(new Error(data.message), { status: response.status, body: data });
    return data;
  }
  const groups = createM02Routes({ request, loadPackages: (_, options) => request('/__fixture/packages', options) });
  function App() {
    const page = useRoutes(groups[selectedRole]);
    return <main>{page ?? <h1>Không tìm thấy màn hình</h1>}</main>;
  }
  createRoot(document.getElementById('root')).render(<BrowserRouter><App /></BrowserRouter>);
`;

const previewHtml = `<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>GradStudio · Kiểm thử M02</title><link rel="stylesheet" href="/m02-preview.css">
<style>
@font-face{font-family:"GS Merriweather";src:url("/fonts/Merriweather-Variable.ttf") format("truetype");font-weight:300 900;font-display:swap}
@font-face{font-family:"GS Be Vietnam";src:url("/fonts/BeVietnamPro-Regular.ttf") format("truetype");font-weight:400;font-display:swap}
@font-face{font-family:"GS Be Vietnam";src:url("/fonts/BeVietnamPro-SemiBold.ttf") format("truetype");font-weight:600 700;font-display:swap}
:root{--font-heading:"GS Merriweather",Georgia,serif;--font-body:"GS Be Vietnam","Segoe UI",sans-serif}
body{margin:0;background:#f5f0e6}
</style></head><body><div id="root"></div><script type="module" src="/m02-preview.js"></script></body></html>`;

function emptyLists(value) {
  if (Array.isArray(value)) return [];
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, emptyLists(item)]));
  }
  return value;
}

function json(response, status, value) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(value));
}

async function startPreview() {
  const built = await build({
    stdin: { contents: previewEntry, loader: 'jsx', resolveDir: process.cwd() },
    bundle: true, platform: 'browser', format: 'esm', minify: true, write: false, outdir: '.',
    define: { 'process.env.NODE_ENV': '"production"' },
    nodePaths: [join(resolve(dependencyFolder), 'node_modules')],
  });
  const bundle = built.outputFiles.find(item => item.path.endsWith('.js')).contents;
  const css = built.outputFiles.find(item => item.path.endsWith('.css')).contents;
  const state = await createState();
  let mode = 'normal';
  const server = createServer(async (request, response) => {
    try {
      const target = new URL(request.url, 'http://localhost');
      if (target.pathname === '/m02-preview.js' || target.pathname === '/m02-preview.css') {
        const isModule = target.pathname.endsWith('.js');
        response.writeHead(200, { 'Content-Type': isModule ? 'text/javascript; charset=utf-8' : 'text/css; charset=utf-8' });
        response.end(isModule ? bundle : css);
        return;
      }
      if (assets.has(target.pathname)) {
        const [file, type] = assets.get(target.pathname);
        const bytes = await readFile(file);
        response.writeHead(200, { 'Content-Type': type });
        response.end(bytes);
        return;
      }
      if (target.pathname === '/__fixture/packages') return json(response, 200, state.catalogue.packages);
      if (!target.pathname.startsWith('/api/')) {
        response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        response.end(previewHtml);
        return;
      }
      const requestMode = mode;
      if (requestMode === 'error') return json(response, 500, { message: 'Lỗi mock kiểm thử.' });
      if (requestMode === 'slow') await new Promise(delay => setTimeout(delay, 2000));
      let text = '';
      for await (const chunk of request) text += chunk;
      const token = (request.headers.authorization ?? '').match(/^Bearer (\w+)$/)?.[1];
      const result = dispatch(state, request.method, request.url, text ? JSON.parse(text) : null, demo[token]);
      return json(response, result.status, requestMode === 'empty' ? emptyLists(result.body) : result.body);
    } catch (error) {
      return json(response, error.status ?? 500, {
        message: error.message, fieldErrors: error.fieldErrors, conflicts: error.conflicts,
      });
    }
  });
  await new Promise((done, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', done);
  });
  return {
    base: `http://127.0.0.1:${server.address().port}`,
    state,
    setMode: value => { mode = value; },
    stop: () => new Promise(done => server.close(done)),
  };
}

const button = (page, name) => page.getByRole('button', { name, exact: true });
const field = (page, label) => page.getByLabel(label, { exact: true });
const heading = (page, name) => page.getByRole('heading', { level: 1, name, exact: true });
const seen = (page, message) => page.getByText(message, { exact: true }).first().waitFor();

async function fillStorySchedule(page) {
  await field(page, 'Ngày chụp').fill('2026-10-24');
  await field(page, 'Người chụp').selectOption('staff-tuan');
  await field(page, 'Phòng').selectOption('room-b');
  await field(page, 'Bắt đầu chụp').fill('09:00');
  await field(page, 'Kết thúc chụp').fill('11:00');
  await page.getByRole('checkbox', { name: 'Có makeup' }).check();
  await field(page, 'Người makeup').selectOption('staff-mai');
  await field(page, 'Bắt đầu makeup').fill('08:00');
  await field(page, 'Kết thúc makeup').fill('09:00');
}

async function proposalDecision(preview, conversationId, proposalId, decision) {
  const response = await fetch(`${preview.base}/api/conversations/${conversationId}/proposals/${proposalId}/decision`, {
    method: 'POST',
    headers: { Authorization: 'Bearer linh', 'Content-Type': 'application/json' },
    body: JSON.stringify({ decision }),
  });
  assert.equal(response.status, 200);
}

async function testAdminFlow(page, preview) {
  await page.goto(preview.base + '/admin/conversations');
  await field(page, 'Lọc trạng thái').selectOption('unanswered');
  await page.getByRole('link', { name: /Nguyễn Thùy Linh/ }).click();
  await heading(page, 'Nguyễn Thùy Linh').waitFor();
  await button(page, 'Gửi tin nhắn').click();
  assert.equal(await field(page, 'Tin nhắn trả lời').getAttribute('aria-invalid'), 'true');
  await field(page, 'Tin nhắn trả lời').fill('Mình sẽ kiểm tra lịch giúp bạn.');
  await button(page, 'Gửi tin nhắn').click();
  await seen(page, 'Mình sẽ kiểm tra lịch giúp bạn.');
  await page.getByRole('link', { name: 'Kiểm tra lịch' }).click();
  await heading(page, 'Tư vấn lịch chụp').waitFor();
  await fillStorySchedule(page);
  await button(page, 'Kiểm tra tài nguyên').click();
  await seen(page, 'Mai bận makeup từ 08:00 đến 12:00.');
  assert(await button(page, 'Tạo booking').isDisabled());
  await button(page, 'Chọn giờ này').click();
  assert.equal(await field(page, 'Bắt đầu chụp').inputValue(), '14:00');
  await button(page, 'Gửi đề xuất vào chat').click();
  await seen(page, 'Chờ khách phản hồi');
  const conversation = preview.state.conversations.find(item => item.id === 'conv-linh-01');
  await proposalDecision(preview, conversation.id, conversation.activeProposalId, 'decline');
  await button(page, 'Cập nhật phản hồi').click();
  await seen(page, 'Khách đã từ chối');
  assert(await button(page, 'Tạo booking').isDisabled());
  await button(page, 'Kiểm tra tài nguyên').click();
  await seen(page, 'Khung giờ còn trống');
  await button(page, 'Gửi đề xuất vào chat').click();
  await seen(page, 'Chờ khách phản hồi');
  await proposalDecision(preview, conversation.id, conversation.activeProposalId, 'accept');
  await button(page, 'Cập nhật phản hồi').click();
  await seen(page, 'Khách đã đồng ý');
  await button(page, 'Tạo booking').click();
  await heading(page, 'GS-1024').waitFor();
  await seen(page, 'Chờ cọc 30%');
  assert.equal(preview.state.bookings.find(item => item.id === 'GS-1024').payment.depositAmount, 540000);
}

async function testBookingActions(page, preview) {
  await page.goto(preview.base + '/admin/bookings/GS-1026');
  await heading(page, 'GS-1026').waitFor();
  await field(page, 'Ngày chụp').fill('2026-10-24');
  await field(page, 'Bắt đầu makeup').fill('08:00');
  await field(page, 'Kết thúc makeup').fill('09:00');
  await field(page, 'Bắt đầu chụp').fill('09:00');
  await field(page, 'Kết thúc chụp').fill('11:00');
  await field(page, 'Người chụp').selectOption('staff-tuan');
  await button(page, 'Lưu lịch mới').click();
  await seen(page, 'Mai bận makeup từ 08:00 đến 12:00.');
  assert.equal(await field(page, 'Bắt đầu chụp').inputValue(), '09:00');
  await field(page, 'Bắt đầu makeup').fill('14:00');
  await field(page, 'Kết thúc makeup').fill('15:00');
  await field(page, 'Bắt đầu chụp').fill('15:00');
  await field(page, 'Kết thúc chụp').fill('17:00');
  await button(page, 'Lưu lịch mới').click();
  await seen(page, 'Đã cập nhật lịch chụp.');
  await button(page, 'Hủy booking').click();
  await button(page, 'Xác nhận hủy').click();
  await seen(page, 'Đã hủy');

  await page.goto(preview.base + '/admin/bookings/GS-1027');
  await field(page, 'Link ảnh cuối').fill('/demo/gs-1027-final.webp');
  await button(page, 'Lưu link ảnh').click();
  const finalLink = page.getByRole('link', { name: 'Mở ảnh đã lưu' });
  await finalLink.waitFor();
  assert.equal((await page.request.get(preview.base + await finalLink.getAttribute('href'))).status(), 200);
  assert.equal(preview.state.bookings.find(item => item.id === 'GS-1027').status, 'booked');
}

async function testSuperadmin(page, preview) {
  await page.goto(preview.base + '/superadmin/admins?role=superadmin');
  await heading(page, 'Tài khoản Admin').waitFor();
  await field(page, 'Họ tên').fill('Admin trình duyệt');
  await field(page, 'Email').fill('thao@gradstudio.test');
  await field(page, 'Mật khẩu').fill('gradstudio-check');
  await button(page, 'Tạo tài khoản').click();
  await page.getByRole('alert').waitFor();
  assert.equal(await field(page, 'Email').getAttribute('aria-invalid'), 'true');
  assert.equal(await page.getByRole('alert').evaluate(element => element === document.activeElement), true);
  assert.equal(await field(page, 'Họ tên').inputValue(), 'Admin trình duyệt');
  await field(page, 'Email').fill('browser-m02@gradstudio.test');
  await button(page, 'Tạo tài khoản').click();
  await seen(page, 'browser-m02@gradstudio.test');
  await page.getByRole('link', { name: 'Cài đặt studio' }).click();
  await heading(page, 'Cài đặt studio').waitFor();
  await field(page, 'Giờ đóng cửa').waitFor();
  assert.equal(await field(page, 'Giờ đóng cửa').inputValue(), '19:00');
  await field(page, 'Giờ đóng cửa').fill('07:00');
  await button(page, 'Lưu cài đặt').click();
  assert.equal(await field(page, 'Giờ đóng cửa').getAttribute('aria-invalid'), 'true');
  await field(page, 'Giờ đóng cửa').fill('20:00');
  await field(page, 'Nhắc trước (giờ)').fill('48');
  await button(page, 'Lưu cài đặt').click();
  await seen(page, 'Đã lưu cài đặt.');
  assert.equal(preview.state.settings.reminderOffsetHours, 48);
}

async function testModes(page, preview) {
  preview.setMode('slow');
  await page.goto(preview.base + '/admin/conversations');
  await seen(page, 'Đang tải hội thoại…');
  await page.getByRole('link', { name: /Nguyễn Thùy Linh/ }).waitFor();
  preview.setMode('error');
  await page.goto(preview.base + '/admin/conversations');
  await seen(page, 'Lỗi mock kiểm thử.');
  preview.setMode('normal');
  await button(page, 'Thử lại').click();
  await page.getByRole('link', { name: /Nguyễn Thùy Linh/ }).waitFor();
  preview.setMode('empty');
  await page.goto(preview.base + '/admin/conversations');
  await seen(page, 'Chưa có hội thoại trong danh sách này.');
  await page.goto(preview.base + '/admin/conversations/conv-linh-01');
  await seen(page, 'Hội thoại chưa có tin nhắn.');
  await page.goto(preview.base + '/admin/conversations/conv-linh-01/schedule');
  await seen(page, 'Chưa có tài nguyên trong ngày đã chọn.');
  assert(await button(page, 'Kiểm tra tài nguyên').isDisabled());
  await page.goto(preview.base + '/admin/bookings');
  await seen(page, 'Chưa có booking trong danh sách này.');
  await page.goto(preview.base + '/superadmin/admins?role=superadmin');
  await seen(page, 'Chưa có tài khoản Admin.');
  preview.setMode('normal');
}

async function testResponsive(page, preview) {
  const destinations = [
    ['/admin/conversations', 'Hội thoại', 'conversations'],
    ['/admin/conversations/conv-linh-01', 'Nguyễn Thùy Linh', 'conversation'],
    ['/admin/conversations/conv-linh-01/schedule', 'Tư vấn lịch chụp', 'schedule'],
    ['/admin/bookings', 'Booking', 'bookings'],
    ['/admin/bookings/GS-1024', 'GS-1024', 'booking'],
    ['/superadmin/admins?role=superadmin', 'Tài khoản Admin', 'admins'],
    ['/superadmin/settings?role=superadmin', 'Cài đặt studio', 'settings'],
  ];
  if (screenshotFolder) await mkdir(screenshotFolder, { recursive: true });
  if (validationFolder) await mkdir(validationFolder, { recursive: true });
  for (const width of [360, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [path, label, fileName] of destinations) {
      await page.goto(preview.base + path, { waitUntil: 'networkidle' });
      await heading(page, label).waitFor();
      const shape = await page.evaluate(() => {
        const scoped = selector => [...document.querySelectorAll('.m02-page ' + selector)];
        return {
          viewport: document.documentElement.clientWidth,
          scroll: document.documentElement.scrollWidth,
          headings: scoped('h1').length,
          unlabeled: scoped('input, .m02-page select, .m02-page textarea').filter(el => !el.labels?.length).length,
          smallTargets: scoped('button, .m02-page nav a, .m02-page summary').filter(el => el.getBoundingClientRect().height < 44).length,
        };
      });
      assert.equal(shape.headings, 1, path);
      assert.equal(shape.unlabeled, 0, path);
      assert.equal(shape.smallTargets, 0, path);
      assert(shape.scroll <= shape.viewport, `${path} overflows at ${width}px: ${JSON.stringify(shape)}`);
      if (screenshotFolder && path.endsWith('/schedule')) {
        await page.screenshot({ path: join(screenshotFolder, `m02-schedule-${width}.png`), fullPage: true, animations: 'disabled' });
      }
      if (validationFolder && width === 1280) {
        await writeFile(join(validationFolder, `${fileName}.html`), await page.content(), 'utf8');
      }
    }
  }
}

async function testKeyboard(page, preview) {
  await page.goto(preview.base + '/superadmin/settings?role=superadmin');
  await field(page, 'Giờ mở cửa').waitFor();
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Tài khoản Admin');
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Cài đặt studio');
  await page.keyboard.press('Tab');
  assert.equal(await field(page, 'Giờ mở cửa').evaluate(element => element === document.activeElement), true);
}

async function runBrowserChecks(preview, chromePath) {
  let browser;
  try {
    const { chromium } = requirePreview('playwright-core');
    browser = await chromium.launch({ executablePath: chromePath, headless: true });
    const page = await browser.newPage({ viewport: { width: 360, height: 900 }, locale: 'vi-VN', reducedMotion: 'reduce' });
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await testAdminFlow(page, preview);
    console.log('PASS G4-G6 Admin: reply, clash, alternative, decline/agree, create GS-1024.');
    await testBookingActions(page, preview);
    console.log('PASS G10: preserve fields on clash, reschedule, cancel, save local final link.');
    await testSuperadmin(page, preview);
    console.log('PASS G11: duplicate field error, create Admin, settings validation and save.');
    await testModes(page, preview);
    console.log('PASS local preview modes: loading, error, Retry, empty; normal restored.');
    await testKeyboard(page, preview);
    console.log('PASS keyboard Tab order and focus on server validation error.');
    await testResponsive(page, preview);
    console.log('PASS 7 routes at 360/768/1280: no horizontal overflow, one H1, labelled fields, tap targets.');
    assert.deepEqual(errors, []);
    console.log('PASS no browser JavaScript errors.');
  } finally {
    if (browser) await browser.close();
    await preview.stop();
  }
}

const preview = await startPreview();
if (manual) {
  preview.setMode(previewMode);
  console.log(`M02 preview (${previewMode})`);
  console.log(`Admin: ${preview.base}/admin/conversations`);
  console.log(`Superadmin: ${preview.base}/superadmin/admins?role=superadmin`);
  console.log('Ctrl+C to stop. Restart to reset the demo data.');
} else {
  await runBrowserChecks(preview, browserTarget);
}
