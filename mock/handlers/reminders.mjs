import { m03Route, response } from '../lib/m03-request.mjs';

export function createReminder(booking, scheduledAt) {
  const milestoneAt = booking.schedule.makeup?.startsAt ?? booking.schedule.shoot.startsAt;
  const milestone = booking.schedule.makeup ? 'trang điểm' : 'chụp';
  const [date, time] = milestoneAt.split('T');
  return {
    id: `reminder-${booking.id}`,
    bookingId: booking.id,
    scheduledAt,
    milestoneAt,
    channels: ['account', 'email'],
    emailStatus: 'pending',
    message: `Lịch ${milestone} ${booking.id} bắt đầu lúc ${time.slice(0, 5)} ngày ${date.split('-').reverse().join('/')}.`,
  };
}

function listReminders({ state, user }) {
  const ids = new Set(state.bookings.filter((booking) => booking.customer.id === user.id).map((booking) => booking.id));
  const reminders = state.reminders.filter((reminder) => ids.has(reminder.bookingId));
  reminders.sort((a, b) => Date.parse(a.scheduledAt) - Date.parse(b.scheduledAt) || a.id.localeCompare(b.id));
  return response(reminders);
}

export const reminderRoutes = [m03Route('GET', '/api/me/reminders', 'customer', listReminders)];
