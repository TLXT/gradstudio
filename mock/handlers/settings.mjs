import { m02Route, rejectFields, rejectUnknownFields, requireObject } from '../lib/m02-request.mjs';

const clockPattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

function updateSettings({ state, body }) {
  const input = requireObject(body);
  const hours = requireObject(input.openingHours, 'openingHours');
  const { opensAt, closesAt } = hours;
  const { reminderOffsetHours } = input;
  const validOpening = typeof opensAt === 'string' && clockPattern.test(opensAt);
  const validClosing = typeof closesAt === 'string' && clockPattern.test(closesAt);

  rejectFields({
    ...rejectUnknownFields(input, ['openingHours', 'reminderOffsetHours']),
    ...rejectUnknownFields(hours, ['opensAt', 'closesAt'], 'openingHours.'),
    'openingHours.opensAt': !validOpening && 'Nhập giờ mở cửa theo HH:mm.',
    'openingHours.closesAt': !validClosing
      ? 'Nhập giờ đóng cửa theo HH:mm.'
      : validOpening && closesAt <= opensAt && 'Giờ đóng cửa phải sau giờ mở cửa.',
    reminderOffsetHours:
      (!Number.isInteger(reminderOffsetHours) || reminderOffsetHours < 1 || reminderOffsetHours > 168) &&
      'Nhập từ 1 đến 168 giờ.',
  });

  state.settings = {
    ...state.settings,
    openingHours: { opensAt, closesAt },
    reminderOffsetHours,
  };
  return { status: 200, body: state.settings };
}

export const settingsRoutes = [
  m02Route('GET', '/api/settings', ['superadmin'], ({ state }) => ({
    status: 200,
    body: state.settings,
  })),
  m02Route('PUT', '/api/settings', ['superadmin'], updateSettings),
];
