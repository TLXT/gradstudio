import { ApiError } from '../api/client.js';

export const tokenKey = 'gradstudio.pa3.token';
const roles = ['customer', 'admin', 'staff', 'superadmin'];

export function createSession(api, storage) {
  let token = null;
  let notice = '';
  try {
    token = storage?.getItem(tokenKey) || null;
  } catch {
    notice = 'Trình duyệt không cho lưu phiên; tải lại sẽ cần đăng nhập.';
  }
  let snapshot = { status: token ? 'checking' : 'anonymous', token, user: null, error: null, notice };
  const subscribers = new Set();
  let generation = 0;
  let controller;
  const publish = (values) => {
    snapshot = { ...snapshot, ...values, token, notice };
    subscribers.forEach((listener) => listener());
  };
  const persist = () => {
    try {
      if (token) storage?.setItem(tokenKey, token);
      else storage?.removeItem(tokenKey);
    } catch {
      notice = 'Trình duyệt không cho lưu phiên; tải lại sẽ cần đăng nhập.';
    }
  };
  const cancel = () => {
    generation++;
    controller?.abort();
  };
  const endSession = (message = '') => {
    notice = message;
    cancel();
    token = null;
    persist();
    publish({ status: 'anonymous', user: null, error: null });
  };
  const expire = () => endSession('Phiên đăng nhập đã hết hạn. Đăng nhập lại để tiếp tục.');
  const logout = () => endSession();
  const detach = api.setAuthHandlers({
    getToken: () => token,
    getRevision: () => generation,
    onUnauthorized: (usedToken, revision) => {
      if (token && token === usedToken && revision === generation) expire();
    },
  });
  const userFrom = (payload) => {
    const user = payload?.user;
    if (
      !user ||
      typeof user.id !== 'string' ||
      typeof user.name !== 'string' ||
      typeof user.email !== 'string' ||
      !roles.includes(user.role)
    ) {
      throw new ApiError('Không đọc được thông tin tài khoản. Vui lòng thử lại.', {
        status: 502,
        code: 'INVALID_RESPONSE',
      });
    }
    return user;
  };
  const restore = async () => {
    if (!token) {
      publish({ status: 'anonymous', user: null, error: null });
      return;
    }
    cancel();
    const current = generation;
    controller = new AbortController();
    publish({ status: 'checking', user: null, error: null });
    try {
      const payload = await api.request('/api/auth/me', { signal: controller.signal });
      if (current === generation) publish({ status: 'authenticated', user: userFrom(payload), error: null });
    } catch (error) {
      if (current !== generation || error.name === 'AbortError') return;
      if (error.status === 401) expire();
      else publish({ status: 'error', user: null, error });
    }
  };
  return {
    getSnapshot: () => snapshot,
    subscribe(listener) {
      subscribers.add(listener);
      return () => subscribers.delete(listener);
    },
    initialize: restore,
    retry: restore,
    logout,
    async login(credentials, { signal } = {}) {
      cancel();
      const current = generation;
      const payload = await api.request('/api/auth/login', { method: 'POST', body: credentials, auth: false, signal });
      if (current !== generation || signal?.aborted) throw new DOMException('Yêu cầu đã hủy.', 'AbortError');
      const user = userFrom(payload);
      if (typeof payload.token !== 'string' || !payload.token)
        throw new ApiError('Máy chủ chưa cấp token hợp lệ.', { status: 502, code: 'INVALID_RESPONSE' });
      token = payload.token;
      notice = '';
      persist();
      publish({ status: 'authenticated', user, error: null });
      return user;
    },
    dispose() {
      cancel();
      detach();
      subscribers.clear();
    },
  };
}
