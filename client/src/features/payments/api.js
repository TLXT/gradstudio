import { bookingApiPath } from '../customer-bookings/g7-data.js';

export const paymentTestRoute = '/payments/test';
export const paymentResultRoute = '/payments/result';
export const paymentApiPath = (id) => '/api/payments/' + encodeURIComponent(id);
export const paymentKindLabel = (kind) => (kind === 'balance' ? 'Khoản còn lại' : 'Cọc 30%');

export function startPayment(request, bookingId, kind, signal) {
  return request(bookingApiPath(bookingId) + '/payments', { method: 'POST', body: { kind }, signal });
}

// The signed vnp_* parameters VNPay put on the return URL, passed on unchanged; the server verifies them.
export function submitGatewayResult(request, paymentId, params, signal) {
  return request(paymentApiPath(paymentId) + '/gateway-result', { method: 'POST', body: params, signal });
}

// Only the VNPay sandbox may be opened as the payment page.
export function gatewayDestination(session) {
  try {
    const url = new URL(session.targetUrl);
    if (url.protocol === 'https:' && ['sandbox.vnpaytest.vn', 'sandbox.vnpayment.vn'].includes(url.hostname))
      return url.href;
  } catch {
    // A missing or invalid URL is handled by the caller.
  }
  return null;
}

// The API supplies the URLs. Keep both destinations inside the routes for this session.
export function paymentDestination(session, field) {
  const href = session?.[field];
  if (typeof href !== 'string' || typeof session?.id !== 'string') return null;

  const base = paymentResultRoute;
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
