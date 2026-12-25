const bookingStatuses = new Map([
  ['pending_deposit', 'Chờ cọc 30%'],
  ['booked', 'Đã đặt lịch'],
  ['completed', 'Hoàn thành'],
  ['cancelled', 'Đã hủy'],
]);

const studioTime = { timeZone: 'Asia/Ho_Chi_Minh' };
const day = new Intl.DateTimeFormat('vi-VN', {
  ...studioTime,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});
const time = new Intl.DateTimeFormat('vi-VN', {
  ...studioTime,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});
const amount = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });

export const bookingsApiPath = '/api/bookings';
export const remindersRoute = '/account/reminders';
export const bookingsRoute = '/bookings';
export const bookingApiPath = (id) => bookingsApiPath + '/' + encodeURIComponent(id);
export const bookingRoute = (id) => bookingsRoute + '/' + encodeURIComponent(id);
export const bookingStatusLabel = (status) => bookingStatuses.get(status) ?? 'Chưa rõ trạng thái';
export const formatDay = (value) => day.format(new Date(value));
export const formatTime = (value) => time.format(new Date(value));
export const formatMoney = (value) => amount.format(value);

function errorDetails(error) {
  return error?.body?.error ?? error?.body ?? error ?? {};
}

export const errorCode = (error) => errorDetails(error).code;
export const errorFields = (error) => errorDetails(error).fieldErrors ?? {};

export function deliveryFileHref(value) {
  if (typeof value !== 'string' || !value || value.length > 2048 || /[\\\s]/u.test(value)) return null;
  if (value.startsWith('/')) return value.startsWith('//') ? null : value;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}
export const errorConflicts = (error) => errorDetails(error).conflicts ?? [];

export function errorMessage(error) {
  return errorDetails(error).message || 'Đã xảy ra lỗi. Vui lòng thử lại.';
}
