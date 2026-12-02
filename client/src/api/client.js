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

export function createApiClient({ fetchImpl = (...args) => globalThis.fetch(...args) } = {}) {
  let handlers = { getToken: () => null, onUnauthorized: () => {} };
  return {
    setAuthHandlers(next) {
      handlers = next;
      return () => { if (handlers === next) handlers = { getToken: () => null, onUnauthorized: () => {} }; };
    },
    async request(path, { method = 'GET', body, signal, auth = true } = {}) {
      apiPath(path);
      const usedToken = auth ? handlers.getToken() : null;
      const revision = handlers.getRevision?.();
      const headers = new Headers({ Accept: 'application/json' });
      if (usedToken) headers.set('Authorization', `Bearer ${usedToken}`);
      const multipart = body instanceof FormData;
      if (body !== undefined && !multipart) headers.set('Content-Type', 'application/json');
      let response;
      try {
        response = await fetchImpl(path, {
          method, headers, signal, cache: 'no-store',
          ...(body !== undefined ? { body: multipart ? body : JSON.stringify(body) } : {}),
        });
      } catch (cause) {
        if (cause.name === 'AbortError' || signal?.aborted) throw cause;
        throw new ApiError('Không kết nối được với studio. Kiểm tra kết nối rồi thử lại.', { cause });
      }
      let payload;
      try { payload = await response.json(); }
      catch (cause) {
        if (cause.name === 'AbortError' || signal?.aborted) throw cause;
        if (response.status === 401 && auth) handlers.onUnauthorized(usedToken, revision);
        throw new ApiError('Phản hồi máy chủ không hợp lệ. Vui lòng thử lại.', {
          status: response.status, code: 'INVALID_RESPONSE', cause,
        });
      }
      if (!response.ok) {
        if (response.status === 401 && auth) handlers.onUnauthorized(usedToken, revision);
        const error = payload?.error ?? {};
        throw new ApiError(error.message || 'Không xử lý được yêu cầu. Vui lòng thử lại.', {
          status: response.status, code: error.code || 'HTTP_ERROR',
          fieldErrors: error.fieldErrors ?? error.fields ?? {}, conflicts: error.conflicts,
        });
      }
      return payload;
    },
  };
}

export const api = createApiClient();
