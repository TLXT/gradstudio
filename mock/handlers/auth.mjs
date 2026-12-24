import { publicUser, tokenFor } from '../lib/auth.mjs';
import { invalidFields, MockError, parseJson, rejectQueryAndGetBody } from '../lib/http.mjs';

const count = (value) => [...value].length;
const emailPattern = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/;

function login({ state, request, query, rawBody }) {
  invalidFields(
    Object.fromEntries([...query.keys()].map((key) => [`query.${key}`, `Tham số ${key} không được hỗ trợ.`])),
  );
  const mediaType = (request.headers['content-type'] ?? '').split(';')[0].trim().toLowerCase();
  if (mediaType !== 'application/json') {
    throw new MockError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Chỉ chấp nhận application/json.');
  }
  const body = parseJson(rawBody);
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    invalidFields({ body: 'Body phải là object JSON.' });
  }
  const errors = Object.fromEntries(
    Object.keys(body)
      .filter((key) => !['email', 'password'].includes(key))
      .map((key) => [key, 'Trường không được hỗ trợ.']),
  );
  let email;
  if (body.email === undefined) errors.email = 'Vui lòng nhập email.';
  else if (typeof body.email !== 'string') errors.email = 'Email phải là chuỗi.';
  else {
    email = body.email.trim().toLowerCase();
    if (!email) errors.email = 'Vui lòng nhập email.';
    else if (count(email) > 254) errors.email = 'Email không được vượt quá 254 ký tự.';
    else if (!emailPattern.test(email)) errors.email = 'Email không hợp lệ.';
  }
  if (body.password === undefined || body.password === '') errors.password = 'Vui lòng nhập mật khẩu.';
  else if (typeof body.password !== 'string') errors.password = 'Mật khẩu phải là chuỗi.';
  else if (count(body.password) > 128) errors.password = 'Mật khẩu không được vượt quá 128 ký tự.';
  invalidFields(errors);
  const user = state.users.find((item) => item.email.trim().toLowerCase() === email && item.password === body.password);
  if (!user) throw new MockError(401, 'INVALID_CREDENTIALS', 'Email hoặc mật khẩu không đúng.');
  return { status: 200, body: { token: tokenFor(user), user: publicUser(user) } };
}

export const authRoutes = [
  { method: 'POST', path: '/api/auth/login', roles: null, handle: login },
  {
    method: 'GET',
    path: '/api/auth/me',
    roles: ['customer', 'admin', 'staff', 'superadmin'],
    handle({ user, query, rawBody }) {
      rejectQueryAndGetBody(query, rawBody);
      return { status: 200, body: { user: publicUser(user) } };
    },
  },
];
