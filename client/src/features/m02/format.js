export const conversationStates = {
  unanswered: 'Chưa trả lời',
  advising: 'Đang tư vấn',
  confirmed: 'Đã chốt lịch',
  completed: 'Hoàn thành',
};

export const bookingStates = {
  pending_deposit: 'Chờ cọc 30%',
  booked: 'Đã đặt lịch',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
};
export const isFullyPaid = ({ depositStatus, balanceStatus }) => depositStatus === 'paid' && balanceStatus === 'paid';

export const proposalStates = {
  pending: 'Chờ khách phản hồi',
  accepted: 'Khách đã đồng ý',
  declined: 'Khách đã từ chối',
};

const dateTime = new Intl.DateTimeFormat('vi-VN', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Ho_Chi_Minh',
});
const money = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });

export const formatDateTime = (value) => (value ? dateTime.format(new Date(value)) : '');
export const formatMoney = (value) => money.format(value);
export const isoLocal = (date, time) => `${date}T${time}:00+07:00`;
export const clock = (value) => value?.slice(11, 16) ?? '';
