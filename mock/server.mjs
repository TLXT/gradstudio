import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { setTimeout as wait } from 'node:timers/promises';
import { authRoutes, userForToken } from './lib/auth.mjs';
import { confirmDeposit, receiveFinalFiles } from './lib/booking-transitions.mjs';
import { HttpError, readBody } from './lib/http-body.mjs';
import { M02Error } from './lib/m02-request.mjs';
import { m02Routes } from './lib/m02-routes.mjs';
import { M03Error } from './lib/m03-request.mjs';
import { m03Routes, planBookingWork } from './lib/m03-routes.mjs';
import { createState } from './lib/state.mjs';

const mode = process.env.MOCK_MODE ?? 'normal';
if (!['normal', 'slow', 'error', 'empty'].includes(mode)) {
  throw new Error('MOCK_MODE phải là normal, slow, error hoặc empty.');
}
const port = 3001;
const state = await createState();
const routes = [...authRoutes, ...m02Routes, ...m03Routes].map(route => ({
  ...route,
  pattern: new RegExp(`^${route.path.replace(/\{(\w+)\}/g, '(?<$1>[^/]+)')}/?$`),
}));
const previewPath = '/demo/gs-1027-final.webp';
const preview = await readFile(new URL(`../client/public${previewPath}`, import.meta.url));
const m02ErrorCodes = {
  400: 'VALIDATION_ERROR', 401: 'UNAUTHENTICATED', 403: 'FORBIDDEN', 404: 'NOT_FOUND',
  409: 'CONFLICT', 503: 'BOOKING_WORK_UNAVAILABLE',
};

function sendJson(response, { status, body }) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(body, mode === 'empty' ? (_key, value) => Array.isArray(value) ? [] : value : null));
}

function serializeError(error) {
  let { status, code, message } = error;
  let details;
  if (error instanceof HttpError) {
    details = error.details;
  } else if (error instanceof M02Error) {
    code = error.conflicts ? 'RESOURCE_CONFLICT' : m02ErrorCodes[status];
    details = { fieldErrors: error.fieldErrors ?? {}, conflicts: error.conflicts };
  } else if (error instanceof M03Error) {
    details = { fields: error.fieldErrors, conflicts: error.conflicts };
  } else {
    console.error(error);
    return { status: 500, body: { error: {
      code: 'INTERNAL_ERROR', message: 'Không thể xử lý yêu cầu. Vui lòng thử lại.', fieldErrors: {},
    } } };
  }
  return { status, body: { error: { code, message, ...details } } };
}

const server = createServer(async (request, response) => {
  const startedAt = Date.now();
  let pathname = '/';
  response.setHeader('Cache-Control', 'no-store');
  response.once('finish', () => {
    console.log(`${request.method} ${pathname} ${response.statusCode} ${Date.now() - startedAt} ms`);
  });
  try {
    const url = new URL(request.url, 'http://localhost');
    pathname = url.pathname;
    const matches = routes.filter(route => route.pattern.test(pathname));
    const route = matches.find(item => item.method === request.method);
    await wait(mode === 'slow' ? 2000 : 150);
    if (response.destroyed) return;
    if (mode === 'error' && route?.path !== '/api/auth/login') {
      throw new HttpError(500, 'MOCK_ERROR', 'Server giả đang ở chế độ lỗi.');
    }
    if (pathname === previewPath && ['GET', 'HEAD'].includes(request.method)) {
      response.writeHead(200, { 'Content-Type': 'image/webp', 'Content-Length': preview.length });
      response.end(request.method === 'HEAD' ? undefined : preview);
      return;
    }
    if (!matches.length) throw new HttpError(404, 'NOT_FOUND', 'Không tìm thấy đường dẫn.');
    if (!route) {
      response.setHeader('Allow', matches.map(item => item.method).join(', '));
      throw new HttpError(405, 'METHOD_NOT_ALLOWED', 'Phương thức không được hỗ trợ.');
    }

    const user = userForToken(state.users, request.headers.authorization);
    const match = route.pattern.exec(pathname);
    const params = Object.fromEntries(Object.entries(match.groups ?? {}).map(([key, value]) => {
      try {
        return [key, decodeURIComponent(value)];
      } catch {
        throw new HttpError(400, 'VALIDATION_ERROR', 'Tham số đường dẫn không hợp lệ.');
      }
    }));
    // Protected handlers already report role errors. Skip body parsing for a denied request.
    const canReadBody = !route.roles.length || route.roles.includes(user?.role);
    const body = canReadBody ? await readBody(request, route) : undefined;
    if (response.destroyed) return;
    const result = await route.handle({
      state, user, params, query: url.searchParams, body, planBookingWork,
      bookingTransitions: { confirmDeposit, receiveFinalFiles },
    });
    sendJson(response, result);
  } catch (error) {
    if (!response.destroyed) sendJson(response, serializeError(error));
  } finally {
    if (!request.readableEnded) request.resume();
  }
});

server.listen(port, 'localhost', () => {
  console.log(`GradStudio mock (${mode}) — http://localhost:${server.address().port}`);
});
