export const bookingPath = (id) => `/api/bookings/${encodeURIComponent(id)}`;
export const bookingRoute = (id) => `/admin/bookings/${encodeURIComponent(id)}`;

export function createBookingApi(request) {
  return {
    read: request,
    reschedule: (id, schedule) => request(bookingPath(id) + '/schedule', { method: 'PATCH', body: { schedule } }),
    cancel: (id) => request(bookingPath(id) + '/cancel', { method: 'POST' }),
    saveLink: (id, finalFileUrl) =>
      request(bookingPath(id) + '/final-link', { method: 'PATCH', body: { finalFileUrl } }),
  };
}
