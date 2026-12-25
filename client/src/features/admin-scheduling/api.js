import { conversationPath } from '../admin-conversations/api.js';

export const resourcesPath = (date) => `/api/schedule/resources?date=${encodeURIComponent(date)}`;

export function createSchedulingApi(request) {
  return {
    read: request,
    check: (schedule) => request('/api/schedule/check', { method: 'POST', body: { schedule } }),
    propose: (id, schedule, packageId) =>
      request(conversationPath(id) + '/proposals', {
        method: 'POST',
        body: { schedule, ...(packageId ? { packageId } : {}) },
      }),
    createBooking: (conversationId, proposalId) =>
      request('/api/bookings', {
        method: 'POST',
        body: { conversationId, proposalId },
      }),
  };
}
