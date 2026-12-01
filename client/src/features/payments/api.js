import { bookingApiPath } from '../customer-bookings/g7-data.js';

export const paymentTestRoute = '/payments/test';
export const paymentResultRoute = '/payments/result';
export const paymentApiPath = id => '/api/payments/' + encodeURIComponent(id);
export const paymentKindLabel = kind => kind === 'balance' ? 'Khoản còn lại' : 'Cọc 30%';

export function startPayment(request, bookingId, kind, signal) {
  return request(bookingApiPath(bookingId) + '/payments', { method: 'POST', body: { kind }, signal });
}

export function submitPaymentResult(request, paymentId, outcome, signal) {
  return request(paymentApiPath(paymentId) + '/test-result', { method: 'POST', body: { outcome }, signal });
}

// The API supplies the URLs. Keep both destinations inside the routes for this session.
export function paymentDestination(session, field) {
  const href = session?.[field];
  if (typeof href !== 'string' || typeof session?.id !== 'string') return null;

  const base = field === 'targetUrl' ? paymentTestRoute : paymentResultRoute;
  const origin = window.location.origin;
  try {
    const url = new URL(href, origin);
    if (url.origin === origin && url.pathname === base + '/' + encodeURIComponent(session.id)) {
      return url.pathname + url.search + url.hash;
    }
  } catch {
    // An invalid URL is handled as a missing destination by the caller.
  }
  return null;
}
