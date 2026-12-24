import { observeApi } from './availability.js';

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'NETWORK_ERROR', fieldErrors = {}, conflicts, cause } = {}) {
    super(message, { cause });
    this.name = 'ApiError';
    Object.assign(this, { status, code, fieldErrors, conflicts });
    // Compatibility for feature handlers expecting an unwrapped API error body.
    this.body = { code, message, fieldErrors, ...(conflicts ? { conflicts } : {}) };
  }
}

function apiPath(path) {
  if (typeof path !== 'string' || !path.startsWith('/api/') || /[\\\s]/u.test(path)) {
    throw new TypeError('API client chỉ nhận đường dẫn tương đối /api/.');
  }
  const url = new URL(path, 'http://gradstudio.invalid');
  if (url.origin !== 'http://gradstudio.invalid' || !url.pathname.startsWith('/api/')) {
    throw new TypeError('Đường dẫn API không hợp lệ.');
  }
  return path;
}

export function createApiClient({ fetchImpl = (...args) => globalThis.fetch(...args), timeoutMs, observe } = {}) {
  let handlers = { getToken: () => null, onUnauthorized: () => {} };
  let sequence = 0;
  return {
    setAuthHandlers(next) {
      handlers = next;
      return () => {
        if (handlers === next) handlers = { getToken: () => null, onUnauthorized: () => {} };
      };
    },
    async request(path, { method = 'GET', body, signal, auth = true } = {}) {
      apiPath(path);
      const usedToken = auth ? handlers.getToken() : null;
      const request = ++sequence;
      const revision = handlers.getRevision?.();
      const headers = new Headers({ Accept: 'application/json' });
      if (usedToken) headers.set('Authorization', `Bearer ${usedToken}`);
      const multipart = body instanceof FormData;
      if (body !== undefined && !multipart) headers.set('Content-Type', 'application/json');
      const timeout = timeoutMs ? AbortSignal.timeout(timeoutMs) : null;
      const requestSignal = timeout && signal ? AbortSignal.any([signal, timeout]) : (timeout ?? signal);
      function connectionError(cause) {
        if (signal?.aborted || cause.name === 'AbortError') throw cause;
        if (timeout?.aborted) {
          observe?.(request, 'timeout');
          throw new ApiError('Máy chủ phản hồi quá lâu. Vui lòng thử lại.', { code: 'REQUEST_TIMEOUT', cause });
        }
        observe?.(request, 'network');
        throw new ApiError('Không kết nối được với studio. Kiểm tra kết nối rồi thử lại.', { cause });
      }
      let response;
      try {
        response = await fetchImpl(path, {
          method,
          headers,
          signal: requestSignal,
          cache: 'no-store',
          ...(body !== undefined ? { body: multipart ? body : JSON.stringify(body) } : {}),
        });
      } catch (cause) {
        connectionError(cause);
      }
      let payload;
      try {
        payload = await response.json();
      } catch (cause) {
        if (requestSignal?.aborted || cause.name === 'AbortError') connectionError(cause);
        if (response.status === 401 && auth) handlers.onUnauthorized(usedToken, revision);
        observe?.(request, response.status >= 500 ? 'server' : 'response');
        throw new ApiError(
          response.status >= 500
            ? 'Máy chủ studio tạm thời không khả dụng. Vui lòng thử lại.'
            : 'Phản hồi máy chủ không hợp lệ. Vui lòng thử lại.',
          {
            status: response.status,
            code: response.status >= 500 ? 'SERVICE_UNAVAILABLE' : 'INVALID_RESPONSE',
            cause,
          },
        );
      }
      observe?.(request, response.status >= 500 ? 'server' : null);
      if (!response.ok) {
        if (response.status === 401 && auth) handlers.onUnauthorized(usedToken, revision);
        const error = payload?.error ?? {};
        throw new ApiError(error.message || 'Không xử lý được yêu cầu. Vui lòng thử lại.', {
          status: response.status,
          code: error.code || 'HTTP_ERROR',
          fieldErrors: error.fieldErrors ?? {},
          conflicts: error.conflicts,
        });
      }
      return payload;
    },
  };
}

export const api = createApiClient({ timeoutMs: 15_000, observe: observeApi });
