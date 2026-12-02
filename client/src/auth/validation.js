export function validateLogin({ email, password }) {
  const errors = {};
  const normalized = email.trim().toLowerCase();
  if (!normalized) errors.email = 'Vui lòng nhập email.';
  else if ([...normalized].length > 254) errors.email = 'Email không được vượt quá 254 ký tự.';
  else if (!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/u.test(normalized)) errors.email = 'Email không hợp lệ.';
  if (!password) errors.password = 'Vui lòng nhập mật khẩu.';
  else if ([...password].length > 128) errors.password = 'Mật khẩu không được vượt quá 128 ký tự.';
  return errors;
}
