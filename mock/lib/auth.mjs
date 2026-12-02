import { isRecord } from './m03-request.mjs';

const allRoles = ['customer', 'admin', 'staff', 'superadmin'];
const tokenFor = user => `token-${user.id}`;

function publicUser({ id, name, role, email }) {
  return { id, name, role, email };
}

export function userForToken(users, authorization) {
  const token = /^Bearer +([^\s]+)$/i.exec(authorization ?? '')?.[1];
  return users.find(user => tokenFor(user) === token);
}

function authError(status, code, message, fieldErrors = {}) {
  return { status, body: { error: { code, message, fieldErrors } } };
}

function login({ state, body }) {
  const validation = fields => authError(400, 'VALIDATION_ERROR', 'Dữ liệu không hợp lệ.', fields);
  if (!isRecord(body)) return validation({ body: 'Body phải là object JSON.' });

  const errors = Object.fromEntries(Object.keys(body)
    .filter(key => key !== 'email' && key !== 'password')
    .map(key => [key, 'Trường không được hỗ trợ.']));
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const { password } = body;
  if (body.email !== undefined && typeof body.email !== 'string') errors.email = 'Email phải là chuỗi.';
  else if (!email) errors.email = 'Vui lòng nhập email.';
  else if ([...email].length > 254) errors.email = 'Email không được vượt quá 254 ký tự.';
  else if (!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email)) errors.email = 'Email không hợp lệ.';

  if (password !== undefined && typeof password !== 'string') errors.password = 'Mật khẩu phải là chuỗi.';
  else if (!password) errors.password = 'Vui lòng nhập mật khẩu.';
  else if ([...password].length > 128) errors.password = 'Mật khẩu không được vượt quá 128 ký tự.';
  if (Object.keys(errors).length) return validation(errors);

  const user = state.users.find(item => item.email === email && item.password === password);
  if (!user) return authError(401, 'INVALID_CREDENTIALS', 'Email hoặc mật khẩu không đúng.');
  return { status: 200, body: { token: tokenFor(user), user: publicUser(user) } };
}

export const authRoutes = [
  { method: 'POST', path: '/api/auth/login', roles: [], handle: login },
  {
    method: 'GET',
    path: '/api/auth/me',
    roles: allRoles,
    handle: ({ user }) => user
      ? { status: 200, body: { user: publicUser(user) } }
      : authError(401, 'UNAUTHENTICATED', 'Vui lòng đăng nhập.'),
  },
];
