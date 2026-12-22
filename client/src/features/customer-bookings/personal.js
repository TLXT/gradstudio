export const bookingIdKey = (userId, bookingId) =>
  'gradstudio:journal:' + encodeURIComponent(userId) + ':' + encodeURIComponent(bookingId);
