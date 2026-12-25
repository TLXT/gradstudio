export const roleHomes = Object.freeze({
  customer: '/customer',
  admin: '/admin',
  staff: '/staff',
  superadmin: '/superadmin',
});
export const customerBookingLink = { path: '/bookings', label: 'Lịch chụp của tôi' };
const roleShortcuts = {
  customer: customerBookingLink,
  admin: { path: '/admin/conversations', label: 'Hội thoại studio' },
  staff: { path: '/staff/jobs', label: 'Công việc của tôi' },
  superadmin: { path: '/superadmin/admins', label: 'Tài khoản Admin' },
};

export function accountShortcut(role) {
  return roleShortcuts[role] ?? customerBookingLink;
}

const paths = new Set(['/', '/account/profile', ...Object.values(roleHomes)]);
export const roleHome = (role) => roleHomes[role] ?? '/forbidden';

// Whitespace, control characters and backslashes can turn a path into another address.
const hasUnsafeCharacter = (value) => [...value].some((c) => c <= ' ' || c === '\\');

export function safeReturnTo(value) {
  if (
    typeof value !== 'string' ||
    !value.startsWith('/') ||
    value.startsWith('//') ||
    hasUnsafeCharacter(value) ||
    /%(?:2f|5c|00)/i.test(value)
  )
    return null;
  try {
    const parsed = new URL(value, 'http://gradstudio.invalid');
    const originalPath = value.split(/[?#]/u)[0];
    const featurePath = [
      /^\/customer\/chat(?:\/[^/]+)?$/,
      /^\/bookings(?:\/[^/]+(?:\/gallery)?)?$/,
      /^\/account\/reminders$/,
      /^\/payments\/(?:test|result)\/[^/]+$/,
      /^\/staff\/jobs(?:\/[^/]+)?$/,
      /^\/admin\/(?:bookings(?:\/[^/]+)?|conversations(?:\/[^/]+(?:\/schedule)?)?)$/,
      /^\/superadmin\/(?:admins|settings)$/,
    ].some((pattern) => pattern.test(parsed.pathname));
    if (
      parsed.origin !== 'http://gradstudio.invalid' ||
      parsed.pathname !== originalPath ||
      !(paths.has(parsed.pathname) || featurePath)
    )
      return null;
    return parsed.pathname + parsed.search + parsed.hash;
  } catch {
    return null;
  }
}
