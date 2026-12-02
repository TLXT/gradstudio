import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { closeSync, openSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const [base, output, playwrightPath, executablePath, port = '3312'] = process.argv.slice(2);
if (!base || !output || !playwrightPath) {
  throw new Error('Usage: node check-pa3-fixes.mjs <preview-url> <output-dir> <playwright-entry> [browser-exe] [mock-port]');
}
const repo = fileURLToPath(new URL('../../../', import.meta.url));
const { chromium } = await import(pathToFileURL(resolve(playwrightPath)).href);
const out = resolve(output);
await mkdir(join(out, 'screens'), { recursive: true });
await mkdir(join(out, 'rendered'), { recursive: true });
const result = { browser: null, steps: [], screenshots: [], routes: [], api: [], console: [], mock: [] };
const save = () => writeFile(join(out, 'fixes-1b6f907-browser.json'), JSON.stringify(result, null, 2));
const wait = ms => new Promise(done => setTimeout(done, ms));
let server;
let currentMode;
async function stopMock() {
  const process = server;
  if (!process || process.exitCode !== null) return;
  await new Promise(done => { process.once('exit', done); process.kill(); });
}
async function mock(mode, label) {
  await stopMock();
  currentMode = mode;
  const logPath = join(out, 'fixes-1b6f907-mock-' + label + '.txt');
  const fd = openSync(logPath, 'w');
  server = spawn(process.execPath, ['mock/server.mjs'], {
    cwd: repo, env: { ...process.env, PORT: port, MOCK_MODE: mode },
    stdio: ['ignore', fd, fd], windowsHide: true,
  });
  closeSync(fd);
  result.mock.push({ mode, label, pid: server.pid });
  for (let i = 0; i < 50; i++) {
    const log = await readFile(logPath, 'utf8');
    if (log.includes('listening')) return;
    if (server.exitCode !== null) throw new Error(log);
    await wait(100);
  }
  throw new Error('Mock did not start');
}
const browser = await chromium.launch({ executablePath: executablePath || undefined, headless: true });
result.browser = browser.version();
const homes = { linh: '/customer', thao: '/admin', mai: '/staff', tuan: '/staff', superadmin: '/superadmin' };
const b = (s, name, scope = s.p) => scope.getByRole('button', { name, exact: typeof name === 'string' }).first();
const f = (s, name) => s.p.getByLabel(name, { exact: true }).first();
const text = (s, value, scope = s.p) => scope.getByText(value, { exact: typeof value === 'string' }).filter({ visible: true }).first();
const href = (s, url, scope = s.p) => scope.locator('a[href=' + JSON.stringify(url) + ']').filter({ visible: true }).first();
const route = s => s.p.url().replace(base, '');
async function session(width = 1280) {
  const context = await browser.newContext({
    viewport: { width, height: 900 }, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh',
    reducedMotion: 'reduce', serviceWorkers: 'block',
  });
  const p = await context.newPage();
  const s = { p, context, actor: 'visitor' };
  p.setDefaultTimeout(8000);
  await context.route('**/*', r => {
    const url = new URL(r.request().url());
    if (['http:', 'https:'].includes(url.protocol) && url.origin !== base) {
      result.console.push({ type: 'external blocked', route: route(s), url: url.href });
      return r.abort();
    }
    return r.continue();
  });
  p.on('pageerror', error => result.console.push({ type: 'pageerror', route: route(s), error: error.message }));
  p.on('console', message => {
    if (['warning', 'error'].includes(message.type())) {
      result.console.push({ type: message.type(), route: route(s), message: message.text() });
    }
  });
  p.on('response', response => {
    const url = new URL(response.url());
    if (!url.pathname.startsWith('/api/')) return;
    result.api.push({ actor: s.actor, route: route(s), mode: currentMode, path: url.pathname + url.search,
      method: response.request().method(), status: response.status(), bearer: Boolean(response.request().headers().authorization) });
  });
  return s;
}
async function go(s, path) {
  assert.equal((await s.p.goto(base + path)).status(), 200);
  await settle(s);
}
const settle = s => s.p.waitForLoadState('networkidle');
async function nav(s, path) {
  const link = href(s, path);
  if (!await link.isVisible()) {
    const menu = s.p.locator('.account-menu-trigger:visible').first();
    if (await menu.getAttribute('aria-expanded') !== 'true') await menu.click();
  }
  await href(s, path).click();
  await s.p.waitForURL(u => u.pathname === path.split(/[?#]/)[0]);
}
async function api(s, method, path, expected, click) {
  const match = response => response.request().method() === method && path.test(new URL(response.url()).pathname);
  const [response] = await Promise.all([s.p.waitForResponse(match), click()]);
  assert.equal(response.status(), expected, method + ' ' + response.url() + ' ' + (await response.text()).slice(0, 600));
  return response;
}
async function login(s, who, target = homes[who]) {
  if (s.actor !== 'visitor') {
    const menu = s.p.locator('.account-menu-trigger:visible').first();
    if (await menu.getAttribute('aria-expanded') !== 'true') await menu.click();
    await b(s, 'Đăng xuất').click();
    s.actor = 'visitor';
    await s.p.waitForURL('**/sign-in');
  }
  if (!route(s).startsWith('/sign-in')) await nav(s, '/sign-in');
  await f(s, 'Email').fill(who + '@gradstudio.test');
  await f(s, 'Mật khẩu').fill(who + '-demo');
  await api(s, 'POST', /\/auth\/login$/, 200, () => b(s, 'Đăng nhập').click());
  s.actor = who;
  await s.p.waitForURL(url => url.pathname === target);
  await settle(s);
}
async function screenshot(s, name, detail, fullPage = true) {
  const file = 'fixes-1b6f907-' + name + '.png';
  await s.p.screenshot({ path: join(out, 'screens', file), fullPage, animations: 'disabled' });
  result.screenshots.push({ file, detail, actor: s.actor, route: route(s), mode: currentMode, width: s.p.viewportSize().width });
}
async function step(s, name, run) {
  try {
    const detail = await run();
    result.steps.push({ name, status: 'PASS', route: route(s), detail });
    console.log('PASS', name, detail ?? '');
  } catch (error) {
    result.steps.push({ name, status: 'FAIL', route: route(s), error: error.stack });
    console.error('FAIL', name, error.message);
    await screenshot(s, name.replace(/[^a-z0-9]+/gi, '-') + '-fail', error.message).catch(() => {});
    await save();
    throw error;
  }
  await save();
}
const ticket = (s, id) => s.p.locator('article[data-status]').filter({ hasText: id }).first();
async function bookings(s, id) {
  await nav(s, '/bookings');
  await s.p.locator('.appointments-result article').first().waitFor();
  for (let i = 0; i < 9 && !await ticket(s, id).isVisible(); i++) {
    await b(s, id === 'GS-1033' ? 'Tiến một ngày' : 'Lùi một ngày').click();
  }
  await ticket(s, id).waitFor();
}
async function gallery(s, id) {
  await bookings(s, id);
  await href(s, '/bookings/' + id + '/gallery', ticket(s, id)).click();
  await text(s, id).waitFor();
}
async function payment(s, id, outcome, kind = 'deposit', status = 200) {
  const button = kind === 'deposit' ? b(s, /Thanh toán.*Cọc 30%/i, ticket(s, id)) : b(s, /Thanh toán.*Khoản còn lại/i);
  await api(s, 'POST', /\/bookings\/[^/]+\/payments$/, 201, () => button.click());
  await s.p.waitForURL('**/payments/test/**');
  await s.p.getByRole('radio', { name: outcome === 'success' ? 'Thành công' : 'Thất bại' }).check();
  await api(s, 'POST', /\/test-result$/, status, () => b(s, 'Gửi kết quả thử').click());
  if (status === 200) {
    await s.p.waitForURL('**/payments/result/**');
    await text(s, /Thanh toán thử (thành công|thất bại)/).waitFor();
  }
}
async function schedule(s, date, startsAt, endsAt, makeupStart, makeupEnd) {
  await f(s, 'Ngày chụp').fill(date);
  await f(s, 'Người chụp').selectOption('staff-tuan');
  await f(s, 'Phòng').selectOption('room-b');
  await f(s, 'Bắt đầu chụp').fill(startsAt);
  await f(s, 'Kết thúc chụp').fill(endsAt);
  await f(s, 'Có makeup').check();
  await f(s, 'Người makeup').selectOption('staff-mai');
  await f(s, 'Bắt đầu makeup').fill(makeupStart);
  await f(s, 'Kết thúc makeup').fill(makeupEnd);
}
async function propose(s, checkClash) {
  await nav(s, '/admin/conversations');
  await nav(s, '/admin/conversations/conv-linh-01');
  await nav(s, '/admin/conversations/conv-linh-01/schedule');
  if (checkClash) {
    await schedule(s, '2026-10-24', '09:00', '11:00', '08:00', '09:00');
    const conflict = await api(s, 'POST', /\/schedule\/check$/, 200, () => b(s, 'Kiểm tra tài nguyên').click());
    assert.equal((await conflict.json()).available, false);
    await text(s, /Mai.*08:00.*12:00/).waitFor();
    await screenshot(s, 'g5-clash', 'Thảo kiểm 09:00, Mai bận và có giờ thay thế.');
  }
  await schedule(s, '2026-10-24', '14:00', '16:00', '13:00', '14:00');
  await api(s, 'POST', /\/schedule\/check$/, 200, () => b(s, 'Kiểm tra tài nguyên').click());
  const r = await api(s, 'POST', /\/proposals$/, 201, () => b(s, 'Gửi đề xuất vào chat').click());
  assert.deepEqual((await r.json()).resourceLabels, { makeupStaff: 'Mai', photographer: 'Tuấn', room: 'Phòng B' });
  await text(s, 'Đang chờ khách phản hồi.').waitFor();
  assert(await b(s, 'Tạo booking').isDisabled());
}
async function conversation(s) {
  await nav(s, '/customer/chat');
  await nav(s, '/customer/chat/conv-linh-01');
  await f(s, 'Nội dung tin nhắn').waitFor();
}
async function jobStatus(s, status) {
  await f(s, 'Trạng thái tiếp theo').selectOption(status);
  await api(s, 'PATCH', /\/api\/jobs\//, 200, () => b(s, 'Lưu tiến độ').click());
  await text(s, 'Đã lưu tiến độ công việc.').waitFor();
}
async function dom(s, name) {
  await writeFile(join(out, 'rendered', name + '.html'), await s.p.content());
}
async function flow() {
  await mock('normal', 'flow');
  const s = await session();
  try {
    await go(s, '/');
    await step(s, 'G1 catalogue dữ liệu và ảnh', async () => {
      assert.equal(await s.p.locator('.style-album-photo').count(), 3);
      await text(s, /Đánh giá/).waitFor();
      for (const width of [360, 768, 1280]) {
        await s.p.setViewportSize({ width, height: 900 });
        await screenshot(s, 'g1-' + width, 'Catalogue và khung ảnh do API cấp.');
      }
    });
    await step(s, 'G2–G4 đăng nhập và chat hai phía', async () => {
      await login(s, 'linh');
      await conversation(s);
      await f(s, 'Nội dung tin nhắn').fill('Em muốn chụp gói Premium ngày 24/10 lúc 09:00, có makeup.');
      await api(s, 'POST', /\/messages$/, 201, () => b(s, 'Gửi tin nhắn').click());
      await text(s, /Em muốn chụp gói Premium/).waitFor();
      await nav(s, '/customer/chat');
      await f(s, 'Loại chụp').selectOption({ label: 'Tốt nghiệp cá nhân' });
      await f(s, 'Ngày mong muốn').fill('2026-10-24');
      await f(s, 'Giờ mong muốn (giờ Việt Nam)').fill('09:00');
      await s.p.getByRole('checkbox', { name: /makeup/i }).first().check();
      await api(s, 'POST', /\/api\/conversations$/, 201, () => b(s, 'Gửi yêu cầu đặt chụp').click());
      await s.p.waitForURL(/\/customer\/chat\/[^/]+/);
      await login(s, 'thao');
      await nav(s, '/admin/conversations');
      await nav(s, '/admin/conversations/conv-linh-01');
      await f(s, 'Tin nhắn trả lời').fill('Chị kiểm tra khung giờ với Mai và Tuấn.');
      await api(s, 'POST', /\/messages$/, 201, () => b(s, 'Gửi tin nhắn').click());
      await text(s, 'Chị kiểm tra khung giờ với Mai và Tuấn.').waitFor();
    });
    await step(s, 'G5–G6 kiểm trùng, đề xuất có tên và tạo GS-1024', async () => {
      await propose(s, true);
      await login(s, 'linh');
      await conversation(s);
      const summary = s.p.locator('.customer-chat-proposal .customer-chat-schedule');
      await text(s, /Nhân viên: Mai/, summary).waitFor();
      assert.match(await summary.innerText(), /Tuấn[\s\S]*Phòng B/);
      assert.doesNotMatch(await summary.innerText(), /staff-|room-/);
      await screenshot(s, 'g6-linh-ten-tai-nguyen', 'Linh thấy Mai, Tuấn và Phòng B từ API.');
      await api(s, 'POST', /\/decision$/, 200, () => b(s, 'Từ chối').click());
      await login(s, 'thao');
      await propose(s, false);
      await login(s, 'linh');
      await conversation(s);
      await api(s, 'POST', /\/decision$/, 200, () => b(s, 'Đồng ý').click());
      await login(s, 'thao');
      await nav(s, '/admin/conversations');
      await nav(s, '/admin/conversations/conv-linh-01');
      await nav(s, '/admin/conversations/conv-linh-01/schedule');
      const r = await api(s, 'POST', /\/api\/bookings$/, 201, () => b(s, 'Tạo booking').click());
      const booking = await r.json();
      assert.equal(booking.id, 'GS-1024');
      assert.equal(booking.status, 'pending_deposit');
    });
    await step(s, 'G7 lịch nổi bật, cọc và nhắc lịch', async () => {
      await login(s, 'linh');
      await bookings(s, 'GS-1024');
      const note = s.p.locator('.appointments-hero-note');
      assert.match(await note.getAttribute('aria-label'), /GS-1024/);
      assert.match(await note.innerText(), /12:50[\s\S]*13:00/);
      assert.match(await s.p.locator('.appointments-result article').first().innerText(), /GS-1024/);
      await screenshot(s, 'g7-gs-1024-uu-tien', 'Booking mới cập nhật GS-1024 hiện trước GS-1030 ở hero và vé.');
      await payment(s, 'GS-1024', 'failure');
      await text(s, 'Chờ cọc 30%').waitFor();
      await screenshot(s, 'g7-gs-1024-coc-fail', 'Cọc fail và booking Chờ cọc 30%.');
      await bookings(s, 'GS-1024');
      await payment(s, 'GS-1024', 'success');
      await text(s, 'Đã đặt lịch').waitFor();
      await screenshot(s, 'g7-gs-1024-coc-success', 'Cọc success và booking Đã đặt lịch.');
      await nav(s, '/bookings');
      await nav(s, '/account/reminders');
      const reminder = s.p.locator('article').filter({ hasText: 'GS-1024' }).first();
      await text(s, 'Email mô phỏng', reminder).waitFor();
    });
    await step(s, 'G8 tiến độ và upload GS-1024', async () => {
      await login(s, 'mai');
      await nav(s, '/staff/jobs');
      await nav(s, '/staff/jobs/job-GS-1024-makeup');
      await text(s, 'GS-1024').waitFor();
      await login(s, 'tuan');
      await nav(s, '/staff/jobs');
      await nav(s, '/staff/jobs/job-GS-1024-shoot');
      await jobStatus(s, 'in_progress');
      await jobStatus(s, 'completed');
      const file = f(s, 'Tệp ảnh xem trước');
      const before = result.api.length;
      await file.setInputFiles({ name: 'wrong.txt', mimeType: 'text/plain', buffer: Buffer.from('test') });
      await b(s, 'Tải ảnh lên').click();
      await text(s, /Chọn ảnh định dạng/).waitFor();
      await file.setInputFiles({ name: 'over.png', mimeType: 'image/png', buffer: Buffer.alloc(6 * 1024 * 1024) });
      await b(s, 'Tải ảnh lên').click();
      await text(s, /vượt giới hạn/).waitFor();
      assert.equal(result.api.slice(before).filter(x => x.path.endsWith('/previews')).length, 0);
      await file.setInputFiles(join(repo, 'screenshots/my-appointments-360.png'));
      const upload = await api(s, 'POST', /\/previews$/, 201, () => b(s, 'Tải ảnh lên').click());
      assert.equal((await upload.json()).id, 'preview-GS-1024-1');
      await text(s, /Đã thêm ảnh/).waitFor();
    });
    await step(s, 'G9/G10 giao ảnh GS-1024 và gallery responsive', async () => {
      await login(s, 'linh');
      await gallery(s, 'GS-1024');
      const image = s.p.locator('img[alt*="GS-1024"]').first();
      await image.scrollIntoViewIfNeeded();
      assert(await image.evaluate(img => img.decode().then(() => img.naturalWidth > 0)));
      await screenshot(s, 'g9-gs-1024-preview', 'Ảnh mới hiển thị trong đúng gallery GS-1024.');
      await s.p.getByRole('checkbox').first().check();
      await api(s, 'PUT', /\/gallery\/selection$/, 200, () => b(s, 'Lưu lựa chọn').click());
      await payment(s, 'GS-1024', 'success', 'balance');
      await login(s, 'tuan');
      await nav(s, '/staff/jobs');
      await nav(s, '/staff/jobs/job-GS-1024-edit');
      await jobStatus(s, 'in_progress');
      await jobStatus(s, 'completed');
      await login(s, 'thao');
      await nav(s, '/admin/bookings');
      await nav(s, '/admin/bookings/GS-1024');
      await f(s, 'Link ảnh cuối').fill('/demo/gs-1027-final.webp');
      await api(s, 'PATCH', /\/final-link$/, 200, () => b(s, 'Lưu link ảnh').click());
      await login(s, 'linh');
      await gallery(s, 'GS-1024');
      await api(s, 'POST', /\/receive$/, 200, () => b(s, 'Nhận ảnh').click());
      await text(s, 'Đã nhận ảnh · Hoàn thành').waitFor();
      assert(await href(s, '/demo/gs-1027-final.webp').isVisible());
      assert.doesNotMatch(await s.p.locator('main').innerText(), /Booking chưa ở trạng thái Đã đặt lịch/);
      for (const width of [360, 768, 1280]) {
        await s.p.setViewportSize({ width, height: 900 });
        const frame = await s.p.locator('.gallery-preview').first().boundingBox();
        const photo = await image.boundingBox();
        const caption = await s.p.locator('.gallery-caption').first().boundingBox();
        assert(photo.y >= frame.y - 1 && photo.y + photo.height <= caption.y + 1);
        await screenshot(s, 'g9-gs-1024-nhan-anh-' + width, 'Đã nhận ảnh, chú thích nằm dưới ảnh và booking Hoàn thành.');
      }
      await dom(s, 'gallery-GS-1024-completed');
    });
    await step(s, 'G9 quota và G7 clash với booking phụ', async () => {
      await gallery(s, 'GS-1033');
      const boxes = s.p.getByRole('checkbox');
      await boxes.last().waitFor();
      assert.equal(await boxes.count(), 31);
      for (let i = 0; i < 30; i++) await boxes.nth(i).check();
      const before = result.api.length;
      await boxes.nth(30).click();
      assert.equal(await boxes.nth(30).isChecked(), false);
      assert.equal(result.api.slice(before).filter(item => item.method === 'PUT').length, 0);
      const saved = await api(s, 'PUT', /\/gallery\/selection$/, 200, () => b(s, 'Lưu lựa chọn').click());
      assert.equal((await saved.json()).selectedPhotoIds.length, 30);
      await bookings(s, 'GS-1030');
      await payment(s, 'GS-1030', 'success', 'deposit', 409);
      await text(s, 'Chưa thể cọc vì trùng lịch').waitFor();
    });
    await step(s, 'G10 đổi/hủy và G11 tạo Admin/cài đặt', async () => {
      await login(s, 'thao');
      await nav(s, '/admin/bookings');
      await nav(s, '/admin/bookings/GS-1026');
      await schedule(s, '2026-10-24', '09:00', '11:00', '08:00', '09:00');
      await api(s, 'PATCH', /\/schedule$/, 409, () => b(s, 'Lưu lịch mới').click());
      assert.equal(await f(s, 'Bắt đầu chụp').inputValue(), '09:00');
      await schedule(s, '2026-10-30', '14:00', '16:00', '13:00', '14:00');
      await api(s, 'PATCH', /\/schedule$/, 200, () => b(s, 'Lưu lịch mới').click());
      await b(s, 'Hủy booking').click();
      await api(s, 'POST', /\/cancel$/, 200, () => b(s, 'Xác nhận hủy').click());
      await login(s, 'superadmin');
      await nav(s, '/superadmin/admins');
      await f(s, 'Họ tên').fill('Admin Kiểm PA3');
      await f(s, 'Email').fill('audit-fixes@gradstudio.test');
      await f(s, 'Mật khẩu').fill('gradstudio-demo-2026');
      const before = result.api.length;
      await api(s, 'POST', /\/admins$/, 201, () => b(s, 'Tạo tài khoản').dblclick());
      await text(s, 'Admin Kiểm PA3').waitFor();
      assert.equal(result.api.slice(before).filter(item => item.method === 'POST' && item.path === '/api/admins').length, 1);
      await nav(s, '/superadmin/settings');
      await f(s, 'Nhắc trước (giờ)').fill('36');
      await s.p.route('**/api/settings', r => {
        if (r.request().method() !== 'PUT') return r.fallback();
        return r.continue({ postData: JSON.stringify({ ...r.request().postDataJSON(), reminderOffsetHours: 0 }) });
      }, { times: 1 });
      const invalid = await api(s, 'PUT', /\/settings$/, 400, () => b(s, 'Lưu cài đặt').click());
      assert.match((await invalid.json()).error.fieldErrors.reminderOffsetHours, /168/);
      await f(s, 'Nhắc trước (giờ)').and(s.p.locator('[aria-invalid="true"]')).waitFor();
      assert.equal(await f(s, 'Nhắc trước (giờ)').inputValue(), '36');
      await api(s, 'PUT', /\/settings$/, 200, () => b(s, 'Lưu cài đặt').click());
    });
  } finally {
    await s.context.close();
  }
}

const checks = {
  visitor: ['/', '/sign-in', '/forbidden', '/missing', '/dich-vu'],
  linh: ['/customer', '/customer/chat', '/customer/chat/conv-linh-01', '/?packageId=graduation-premium&conversationId=conv-linh-01#chat', '/customer/chat/unknown-after-G3', '/conversations', '/conversations/conv-linh-01', '/account/profile', '/bookings', '/bookings/GS-1030', '/account/reminders', '/bookings/GS-1031/gallery', '/payments/test/audit-not-created', '/payments/result/audit-not-created'],
  thao: ['/admin', '/admin/conversations', '/admin/conversations/conv-linh-01', '/admin/conversations/conv-linh-01/schedule', '/admin/bookings', '/admin/bookings/GS-1026', '/account/profile'],
  mai: ['/staff', '/staff/jobs', '/staff/jobs/job-GS-1026-makeup', '/account/profile'],
  tuan: ['/staff/jobs/job-GS-1031-edit'],
  superadmin: ['/superadmin', '/superadmin/admins', '/superadmin/settings', '/account/profile'],
};
const domRoutes = new Set(['/', '/sign-in', '/customer/chat', '/customer/chat/conv-linh-01', '/bookings', '/bookings/GS-1030', '/account/reminders', '/bookings/GS-1031/gallery', '/admin', '/admin/conversations', '/admin/conversations/conv-linh-01', '/admin/conversations/conv-linh-01/schedule', '/admin/bookings', '/admin/bookings/GS-1026', '/staff/jobs', '/staff/jobs/job-GS-1031-edit', '/superadmin/admins', '/superadmin/settings']);
async function responsive() {
  await mock('normal', 'responsive');
  const roles = await Promise.allSettled(Object.entries(checks).map(async ([actor, routes]) => {
    const s = await session();
    try {
      await go(s, '/');
      if (actor !== 'visitor') await login(s, actor);
      for (const url of routes) for (const width of [360, 768, 1280]) {
        await s.p.setViewportSize({ width, height: 900 });
        await go(s, url);
        const first = route(s);
        assert.equal((await s.p.reload()).status(), 200);
        await settle(s);
        assert.equal(route(s), first);
        const metrics = await s.p.evaluate(() => ({
          width: document.documentElement.scrollWidth, main: document.querySelectorAll('main').length,
          h1: document.querySelectorAll('h1').length, invalidImages: document.querySelectorAll('img:not([src]):not([srcset])').length,
          shortControls: [...document.querySelectorAll('main button, main a[href], main summary, header button, header a[href], footer a[href]')].filter(node => {
            const rect = node.getBoundingClientRect();
            if (!rect.width || !rect.height || getComputedStyle(node).visibility === 'hidden'
                || node.matches('[href^="mailto:"],[href^="tel:"],.skip-link') || node.closest('dialog:not([open])')) return false;
            const surrounding = node.closest('p,dd,figcaption');
            return rect.height < 43.99 && (node.tagName === 'BUTTON' || !surrounding || surrounding.textContent.trim() === node.textContent.trim());
          }).map(node => ({ label: node.textContent.trim() || node.getAttribute('aria-label'), height: node.getBoundingClientRect().height })),
        }));
        result.routes.push({ actor, url, width, metrics });
        assert.deepEqual([metrics.width, metrics.main, metrics.h1, metrics.invalidImages], [width, 1, 1, 0], url + ' at ' + width);
        if (width === 1280 && domRoutes.has(url)) {
          const key = url === '/' ? 'home' : url.slice(1).replace(/\//g, '-');
          await dom(s, key);
        }
      }
      console.log('PASS direct/F5', actor, routes.length * 3);
    } finally {
      await s.context.close();
    }
  }));
  for (const entry of roles) if (entry.status === 'rejected') throw entry.reason;
}
async function modesAndStudio() {
  await mock('normal', 'studio');
  const s = await session(360);
  try {
    await go(s, '/');
    await login(s, 'linh');
    await nav(s, '/bookings');
    await step(s, 'HTML Góc studio trước khi chụp, đã chụp và đặt lại', async () => {
      const photos = s.p.locator('.appointments-photo-front img');
      assert.equal(await photos.count(), 0);
      await s.p.locator('#ap-studio-camera').press('Enter');
      await photos.first().waitFor();
      assert(await photos.first().getAttribute('src'));
      await dom(s, 'bookings-camera-after');
      await s.p.locator('#ap-studio-reset').click();
      await photos.first().waitFor({ state: 'detached' });
      await screenshot(s, 'studio-reset-360', 'Đặt lại studio, không còn img trống trong DOM.');
    });
    await mock('slow', 'slow');
    await step(s, 'Slow báo tải và gửi đúng một GET nhắc lịch', async () => {
      const before = result.api.length;
      const start = Date.now();
      const read = s.p.waitForResponse(r => r.url().endsWith('/api/me/reminders'));
      await nav(s, '/account/reminders');
      await text(s, /Đang tải nhắc lịch/).waitFor();
      await screenshot(s, 'slow-nhac-lich', 'Loading của Nhắc lịch trong lúc chờ mock slow.', false);
      assert.equal((await read).status(), 200);
      assert(Date.now() - start >= 1900);
      assert.equal(result.api.slice(before).filter(r => r.path === '/api/me/reminders').length, 1);
    });
    await mock('error', 'error');
    await step(s, 'Retry đổi error sang normal trong cùng document', async () => {
      await api(s, 'GET', /\/api\/bookings$/, 500, () => nav(s, '/bookings'));
      const retry = s.p.locator('section.appointments-schedule').getByRole('button', { name: 'Thử lại', exact: true });
      await retry.waitFor();
      await s.p.evaluate(() => { window.auditSameDocument = true; });
      await screenshot(s, 'error-before-retry', 'Khách thấy lỗi 500 ở danh sách booking.');
      await mock('normal', 'normal-retry');
      await api(s, 'GET', /\/api\/bookings$/, 200, () => retry.click());
      assert(await s.p.evaluate(() => window.auditSameDocument));
      await s.p.locator('.appointments-result article').first().waitFor();
      await screenshot(s, 'error-after-retry', 'Cùng tab tải lại booking sau khi mock về normal.');
    });
    await mock('empty', 'empty');
    await step(s, 'Empty catalogue, Inspiration và upload', async () => {
      await go(s, '/');
      await text(s, 'Chưa có ảnh tham khảo phong cách.').waitFor();
      assert.equal(await s.p.locator('.style-album-photo').count(), 0);
      await screenshot(s, 'empty-catalogue', 'Bộ ảnh tham khảo có empty state, không còn ảnh tĩnh.');
      await go(s, '/bookings');
      await text(s, 'Chưa có ảnh tham khảo phong cách.').waitFor();
      assert.equal(await s.p.locator('.appointments-polaroid').count(), 0);
      await login(s, 'tuan');
      await go(s, '/staff/jobs/job-GS-1031-edit');
      await text(s, 'Chưa có định dạng ảnh được hỗ trợ.').waitFor();
      assert.equal(await b(s, 'Tải ảnh lên').count(), 0);
      await screenshot(s, 'empty-staff-upload', 'Staff edit thiếu MIME, hiện thông báo và ẩn form upload.');
    });
  } finally {
    await s.context.close();
  }
}
async function rejectedJson(s, method, pathname, mutate, field, click) {
  await s.p.route(url => pathname.test(url.pathname), route => {
    if (route.request().method() !== method) return route.fallback();
    const body = mutate(route.request().postDataJSON());
    return route.continue({ postData: JSON.stringify(body) });
  }, { times: 1 });
  const rejected = await api(s, method, pathname, 400, click);
  const { error } = await rejected.json();
  assert.deepEqual(Object.keys(error).sort(), ['code', 'fieldErrors', 'message']);
  const message = error.fieldErrors[field];
  assert.equal(typeof message, 'string');
  await text(s, message).waitFor();
  return message;
}
async function described(s, control, expected) {
  await control.and(s.p.locator('[aria-invalid="true"]')).waitFor();
  const ids = (await control.getAttribute('aria-describedby')).split(/\s+/);
  const messages = await Promise.all(ids.map(id => s.p.locator('[id=' + JSON.stringify(id) + ']').innerText()));
  assert(messages.includes(expected));
}
async function formRegressions() {
  await mock('normal', 'forms');
  const s = await session(360);
  try {
    await go(s, '/bookings/GS-1030?from=check#main');
    await step(s, 'Auth keyboard, lỗi 400, returnTo và sai quyền', async () => {
      assert.match(route(s), /^\/sign-in/);
      await s.p.reload();
      await f(s, 'Email').fill('linh@gradstudio.test');
      await f(s, 'Mật khẩu').fill('linh-demo');
      const email = await rejectedJson(s, 'POST', /\/auth\/login$/, body => ({ ...body, email: 'x' }),
        'email', () => f(s, 'Mật khẩu').press('Enter'));
      await described(s, f(s, 'Email'), email);
      assert.equal(await f(s, 'Email').inputValue(), 'linh@gradstudio.test');
      await login(s, 'linh', '/bookings/GS-1030');
      assert.equal(route(s), '/bookings/GS-1030?from=check#main');
      await nav(s, '/bookings/GS-1030/gallery');
      await s.p.goBack();
      await s.p.waitForURL(u => u.pathname === '/bookings/GS-1030');
      assert.equal(route(s), '/bookings/GS-1030?from=check#main');
      await go(s, '/admin/bookings');
      assert.match(route(s), /^\/forbidden/);
    });
    await step(s, 'G3 hai form giữ input sau HTTP 400', async () => {
      await conversation(s);
      const draft = 'Giữ nội dung đã nhập khi studio báo lỗi.';
      await f(s, 'Nội dung tin nhắn').fill(draft);
      const reply = await rejectedJson(s, 'POST', /\/messages$/, () => ({ text: '' }),
        'text', () => b(s, 'Gửi tin nhắn').click());
      await described(s, f(s, 'Nội dung tin nhắn'), reply);
      assert.equal(await f(s, 'Nội dung tin nhắn').inputValue(), draft);
      await nav(s, '/customer/chat');
      await f(s, 'Loại chụp').selectOption({ label: 'Tốt nghiệp cá nhân' });
      await f(s, 'Ngày mong muốn').fill('2026-10-24');
      await f(s, 'Giờ mong muốn (giờ Việt Nam)').fill('09:00');
      await s.p.getByRole('checkbox', { name: /makeup/i }).first().check();
      const extras = await rejectedJson(s, 'POST', /\/api\/conversations$/, body => ({
        ...body, message: { ...body.message, request: { ...body.message.request, extraIds: ['invalid-audit-extra'] } },
      }), 'message.request.extraIds', () => b(s, 'Gửi yêu cầu đặt chụp').click());
      const group = s.p.getByRole('group', { name: 'Dịch vụ thêm' }).first();
      const id = await group.getAttribute('aria-describedby');
      assert.equal(await s.p.locator('[id=' + JSON.stringify(id) + ']').innerText(), extras);
      assert(await s.p.getByRole('checkbox', { name: /makeup/i }).first().isChecked());
    });
    await step(s, 'G7 hai route thanh toán thật tại 360/768/1280', async () => {
      await bookings(s, 'GS-1030');
      const r = await api(s, 'POST', /\/payments$/, 201, () => b(s, /Thanh toán.*Cọc 30%/i, ticket(s, 'GS-1030')).click());
      const { targetUrl, returnUrl } = await r.json();
      for (const [page, url] of [['test', targetUrl], ['result', returnUrl]]) {
        for (const width of [360, 768, 1280]) {
          await s.p.setViewportSize({ width, height: 900 });
          await go(s, url);
          await s.p.reload();
          await text(s, 'GS-1030').waitFor();
          assert.equal(await s.p.evaluate(() => document.documentElement.scrollWidth), width);
        }
        await dom(s, 'payments-' + page + '-GS-1030');
      }
    });
    await step(s, 'G8 lỗi 400 cho tiến độ và multipart đúng trường', async () => {
      await login(s, 'tuan');
      await go(s, '/staff/jobs/job-GS-1031-edit');
      const state = f(s, 'Trạng thái tiếp theo');
      await state.selectOption('in_progress');
      const error = await rejectedJson(s, 'PATCH', /\/api\/jobs\/job-GS-1031-edit$/, () => ({ status: 'invalid-audit-status' }),
        'status', () => b(s, 'Lưu tiến độ').click());
      await described(s, state, error);
      assert.equal(await state.inputValue(), 'in_progress');
      const control = f(s, 'Tệp ảnh xem trước');
      await control.setInputFiles(join(repo, 'screenshots/my-appointments-360.png'));
      await s.p.route('**/api/jobs/job-GS-1031-edit/previews', async route => {
        const response = await route.fetch({
          headers: { ...route.request().headers(), 'content-type': 'multipart/form-data; boundary=gradstudio-audit' },
          postData: '--gradstudio-audit\r\nContent-Disposition: form-data; name="wrong"\r\n\r\ncheck\r\n--gradstudio-audit--\r\n',
        });
        await route.fulfill({ response });
      }, { times: 1 });
      const r = await api(s, 'POST', /\/previews$/, 400, () => b(s, 'Tải ảnh lên').click());
      await described(s, control, (await r.json()).error.fieldErrors.file);
      assert.equal(await control.evaluate(input => input.files.length), 1);
    });
    await step(s, 'G5 check lịch và G10 link HTTPS hợp lệ', async () => {
      await login(s, 'thao');
      await nav(s, '/admin/conversations');
      await nav(s, '/admin/conversations/conv-linh-01');
      await nav(s, '/admin/conversations/conv-linh-01/schedule');
      await schedule(s, '2026-10-24', '14:00', '16:00', '13:00', '14:00');
      const error = await rejectedJson(s, 'POST', /\/schedule\/check$/, body => ({
        ...body, schedule: { ...body.schedule, shoot: { ...body.schedule.shoot, endsAt: 'invalid' } },
      }), 'schedule.shoot.endsAt', () => b(s, 'Kiểm tra tài nguyên').click());
      await described(s, f(s, 'Kết thúc chụp'), error);
      assert.equal(await f(s, 'Kết thúc chụp').inputValue(), '16:00');
      await nav(s, '/admin/bookings');
      await nav(s, '/admin/bookings/GS-1032');
      const finalLink = 'https://example.test/gradstudio/GS-1032';
      await f(s, 'Link ảnh cuối').fill(finalLink);
      const linkError = await rejectedJson(s, 'PATCH', /\/final-link$/, () => ({ finalFileUrl: 'http://example.test/invalid' }),
        'finalFileUrl', () => b(s, 'Lưu link ảnh').click());
      await described(s, f(s, 'Link ảnh cuối'), linkError);
      assert.equal(await f(s, 'Link ảnh cuối').inputValue(), finalLink);
      await api(s, 'PATCH', /\/final-link$/, 200, () => b(s, 'Lưu link ảnh').click());
      await login(s, 'linh');
      await gallery(s, 'GS-1032');
      await api(s, 'POST', /\/receive$/, 200, () => b(s, 'Nhận ảnh').click());
      const link = s.p.getByRole('link', { name: 'Mở file ảnh (tab mới)' });
      assert.equal(await link.getAttribute('href'), finalLink);
    });
    await step(s, 'G9 lưu chọn lỗi 400 vẫn giữ checkbox', async () => {
      await gallery(s, 'GS-1033');
      const check = s.p.getByRole('checkbox').first();
      await check.check();
      await rejectedJson(s, 'PUT', /\/gallery\/selection$/, body => ({ photoIds: [...body.photoIds, ...body.photoIds] }),
        'photoIds', () => b(s, 'Lưu lựa chọn').click());
      assert(await check.isChecked());
    });
  } finally {
    await s.context.close();
  }
}
try {
  const lane = process.env.GRADSTUDIO_CHECK_LANE;
  if (!lane || lane === 'flow') await flow();
  if (!lane || lane === 'responsive') await responsive();
  if (!lane || lane === 'modes') await modesAndStudio();
  if (!lane || lane === 'forms') await formRegressions();
  assert.equal(result.console.filter(item => item.type === 'pageerror').length, 0);
} finally {
  await save();
  await browser.close();
  await stopMock();
}
