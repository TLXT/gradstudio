import { randomUUID } from 'node:crypto';
import { M02Error, m02Route, rejectFields, rejectUnknownFields, requireObject } from '../lib/m02-request.mjs';

function adminView({ id, name, email, role }) {
  return { id, name, email, role };
}

function createAdmin({ state, body }) {
  const input = requireObject(body);
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
  const { password } = input;
  rejectFields({
    ...rejectUnknownFields(input, ['name', 'email', 'password']),
    name: (!name || name.length > 100) && 'Nhập tên từ 1 đến 100 ký tự.',
    email: (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) && 'Nhập địa chỉ email hợp lệ.',
    password:
      (typeof password !== 'string' || password.length < 8 || password.length > 128 || !password.trim()) &&
      'Nhập mật khẩu từ 8 đến 128 ký tự.',
  });

  if (state.users.some((existing) => existing.email?.trim().toLowerCase() === email)) {
    throw new M02Error(409, 'Email đã được sử dụng.', { fieldErrors: { email: 'Email đã được sử dụng.' } });
  }
  const admin = { id: `user-${randomUUID()}`, name, email, password, role: 'admin' };
  state.users.push(admin);
  return { status: 201, body: adminView(admin) };
}

export const adminRoutes = [
  m02Route('GET', '/api/admins', ['superadmin'], ({ state }) => ({
    status: 200,
    body: state.users.filter((user) => user.role === 'admin').map(adminView),
  })),
  m02Route('POST', '/api/admins', ['superadmin'], createAdmin),
];
