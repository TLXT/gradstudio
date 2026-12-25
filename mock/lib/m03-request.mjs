export class M03Error extends Error {
  constructor(status, code, message, { fieldErrors, conflicts } = {}) {
    super(message);
    this.name = 'M03Error';
    this.status = status;
    this.code = code;
    if (fieldErrors) this.fieldErrors = fieldErrors;
    if (conflicts) this.conflicts = conflicts;
  }
}

export function m03Route(method, path, role, handler) {
  return {
    method,
    path,
    roles: [role],
    handle({ user, params = {}, query = new URLSearchParams(), ...context }) {
      if (!user) throw new M03Error(401, 'UNAUTHENTICATED', 'Cần đăng nhập.');
      if (user.role !== role) throw new M03Error(403, 'FORBIDDEN', 'Tài khoản không có quyền thực hiện thao tác.');
      return handler({ ...context, user, params, query });
    },
  };
}

export function response(body, status = 200) {
  return { status, body: structuredClone(body) };
}

export function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function validId(value) {
  return typeof value === 'string' && value.trim() !== '' && value.length <= 128;
}

export function rejectFields(fieldErrors) {
  if (Object.keys(fieldErrors).length) {
    throw new M03Error(400, 'VALIDATION_ERROR', 'Dữ liệu chưa hợp lệ.', { fieldErrors });
  }
}

export function readField(body, field, validate, message) {
  if (!isRecord(body)) rejectFields({ body: 'Cần gửi một object JSON.' });
  const errors = Object.fromEntries(
    Object.keys(body)
      .filter((key) => key !== field)
      .map((key) => [key, 'Trường này không được hỗ trợ.']),
  );
  if (!validate(body[field])) errors[field] = message;
  rejectFields(errors);
  return body[field];
}

export function findOwnedBooking(state, bookingId, userId) {
  const booking = state.bookings.find((item) => item.id === bookingId && item.customer.id === userId);
  if (!booking) throw new M03Error(404, 'NOT_FOUND', 'Không tìm thấy booking.');
  return booking;
}
