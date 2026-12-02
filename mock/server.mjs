import { createServer } from 'node:http';
import { access, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { authRoutes } from './handlers/auth.mjs';
import { catalogueRoutes } from './handlers/catalogue.mjs';
import { userFromBearer } from './lib/auth.mjs';
import { MockError, readBody, requireRole, sendJson, serializeError } from './lib/http.mjs';
import { applyMode, modes, waitForMode } from './lib/modes.mjs';
import { createState } from './lib/state.mjs';

import { HttpError, readBody as readFeatureBody } from './lib/http-body.mjs';
import { M03Error } from './lib/m03-request.mjs';
import { m03Routes, planBookingWork as defaultBookingWork } from './lib/m03-routes.mjs';
import { confirmDeposit, receiveFinalFiles } from './lib/booking-transitions.mjs';

const previewPath = '/demo/gs-1027-final.webp';
const preview = await readFile(new URL('../client/public' + previewPath, import.meta.url));

function serializeFeatureError(error) {
  if (error instanceof M03Error || error instanceof HttpError) {
    const details = error instanceof HttpError ? error.details : { fields: error.fieldErrors, conflicts: error.conflicts };
    return { status: error.status, body: { error: { code: error.code, message: error.message, ...details } } };
  }
  const result = serializeError(error);
  if (error?.conflicts) result.body.error.code = 'RESOURCE_CONFLICT';
  if (error?.status === 503) result.body.error.code = 'BOOKING_WORK_UNAVAILABLE';
  return result;
}

export function readConfig(env = process.env) {
  const value = env.PORT ?? '3001';
  if (!/^\d+$/.test(String(value)) || Number(value) > 65535) throw new Error('PORT phải là số nguyên từ 0 đến 65535.');
  const mode = env.MOCK_MODE ?? 'normal';
  if (!modes.includes(mode)) throw new Error(`MOCK_MODE phải là ${modes.join(', ')}.`);
  return { port: Number(value), mode };
}

function pathPattern(path) {
  return new RegExp('^' + path.split('/').map(part => {
    const parameter = part.match(/^\{(\w+)\}$/);
    return parameter ? `(?<${parameter[1]}>[^/]+)` : part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }).join('/') + '$');
}

async function checkoutRoutes(state) {
  const moduleUrl = new URL('./lib/m02-routes.mjs', import.meta.url);
  try { await access(moduleUrl); }
  catch (error) { if (error.code === 'ENOENT') return []; throw error; }
  const { m02Routes } = await import(moduleUrl);
  if (!Array.isArray(m02Routes)) throw new Error('m02Routes trong checkout phải là array đã bàn giao.');
  for (const name of ['availability', 'settings', 'conversations', 'bookings']) {
    if (!(name in state)) throw new Error(`Handler M02 đã có nhưng thiếu seed ${name}.json; không dựng seed thay owner.`);
  }
  return m02Routes;
}

export async function createMockServer({ state, mode = 'normal', log = console.log, planBookingWork = defaultBookingWork } = {}) {
  if (!modes.includes(mode)) throw new Error('MOCK_MODE không hợp lệ.');
  state ??= await createState();
  const optional = await checkoutRoutes(state);
  const routes = [...authRoutes, ...catalogueRoutes, ...optional, ...(state.m03 ? m03Routes : [])].map(route => {
    if (typeof route.handle !== 'function' || !route.method || !route.path) throw new Error('Route handler không hợp lệ.');
    return { ...route, pattern: pathPattern(route.path) };
  });
  const server = createServer(async (req, res) => {
    res.once('finish', () => log(`${req.method} ${req.url} ${res.statusCode}`));
    let result;
    let headers = {};
    await waitForMode(mode);
    try {
      const url = new URL(req.url, 'http://localhost');
      if (mode === 'error' && !(req.method === 'POST' && url.pathname === '/api/auth/login')) {
        req.resume();
        throw new MockError(500, 'MOCK_ERROR', 'Server giả đang ở chế độ lỗi.');
      }
      if (url.pathname === previewPath && ['GET', 'HEAD'].includes(req.method)) {
        res.writeHead(200, { 'Content-Type': 'image/webp', 'Content-Length': preview.length });
        res.end(req.method === 'HEAD' ? undefined : preview);
        return;
      }
      const matching = routes.filter(route => route.pattern.test(url.pathname));
      const route = matching.find(item => item.method === req.method);
      if (!route) {
        req.resume();
        if (!matching.length) throw new MockError(404, 'NOT_FOUND', 'Không tìm thấy dữ liệu.');
        headers = { Allow: [...new Set(matching.map(item => item.method))].join(', ') };
        throw new MockError(405, 'METHOD_NOT_ALLOWED', 'Phương thức không được hỗ trợ.');
      }
      const user = userFromBearer(state, req.headers.authorization);
      const params = Object.fromEntries(Object.entries(url.pathname.match(route.pattern).groups ?? {})
        .map(([key, value]) => [key, decodeURIComponent(value)]));
      const isM01 = route.path === '/api/auth/login' || route.path === '/api/auth/me' || route.path === '/api/catalogue';
      if (isM01 && Array.isArray(route.roles)) requireRole(user, route.roles);
      const canReadBody = !route.roles?.length || route.roles.includes(user?.role);
      const rawBody = isM01 ? await readBody(req) : undefined;
      const body = !isM01 && canReadBody ? await readFeatureBody(req, route) : undefined;
      if (!canReadBody) req.resume();
      result = await route.handle({
        state, user, params, query: url.searchParams, request: req, rawBody,
        body, planBookingWork, bookingTransitions: { confirmDeposit, receiveFinalFiles },
      });
      if (!result || !Number.isInteger(result.status) || result.body === undefined) throw new Error('Handler phải trả status/body.');
    } catch (error) {
      req.resume();
      result = serializeFeatureError(error);
    }
    sendJson(res, result.status, applyMode(result.body, mode), headers);
  });
  return server;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const { port, mode } = readConfig();
    const server = await createMockServer({ mode });
    server.on('error', error => { console.error(`Mock startup failed: ${error.message}`); process.exitCode = 1; });
    server.listen(port, () => console.error(`GradStudio mock listening PORT=${server.address().port} MODE=${mode}`));
  } catch (error) {
    console.error(`Mock startup failed: ${error.message}`);
    process.exitCode = 1;
  }
}
