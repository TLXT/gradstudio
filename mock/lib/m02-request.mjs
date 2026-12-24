export class M02Error extends Error {
  constructor(status, message, { fieldErrors, conflicts } = {}) {
    super(message);
    this.name = 'M02Error';
    this.status = status;
    this.fieldErrors = fieldErrors;
    this.conflicts = conflicts;
  }
}

export function rejectFields(fields) {
  const fieldErrors = Object.fromEntries(Object.entries(fields).filter(([, message]) => typeof message === 'string'));
  if (Object.keys(fieldErrors).length) {
    throw new M02Error(400, 'Dữ liệu chưa hợp lệ.', { fieldErrors });
  }
}

export function requireObject(value, field = 'body') {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    rejectFields({ [field]: 'Cần gửi một object hợp lệ.' });
  }
  return value;
}

export function rejectUnknownFields(value, allowed, prefix = '') {
  return Object.fromEntries(
    Object.keys(value)
      .filter((key) => !allowed.includes(key))
      .map((key) => [prefix + key, 'Trường này không được hỗ trợ.']),
  );
}

export function statusFilter(query, allowed) {
  const status = query.get('status');
  rejectFields({
    status: status !== null && !allowed.includes(status) && 'Trạng thái không hợp lệ.',
  });
  return status;
}

export function m02Route(method, path, roles, handler) {
  return {
    method,
    path,
    roles,
    handle({ user, query = new URLSearchParams(), params = {}, ...context }) {
      if (!user) throw new M02Error(401, 'Cần đăng nhập.');
      if (!roles.includes(user.role)) throw new M02Error(403, 'Tài khoản không có quyền thực hiện thao tác.');
      return handler({ ...context, user, query, params });
    },
  };
}
