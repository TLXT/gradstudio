import { bookingApiPath, bookingRoute } from '../customer-bookings/g7-data.js';

export const customerGalleryRoute = '/bookings/:bookingId/gallery';
export const customerGalleryPath = (id) => `${bookingRoute(id)}/gallery`;
export const galleryApiPath = (id) => `${bookingApiPath(id)}/gallery`;

export function saveGallerySelection(request, bookingId, photoIds, signal) {
  return request(`${galleryApiPath(bookingId)}/selection`, { method: 'PUT', body: { photoIds }, signal });
}

export function receiveGalleryFiles(request, bookingId, signal) {
  return request(`${bookingApiPath(bookingId)}/receive`, { method: 'POST', signal });
}

export function localFilePath(value) {
  if (typeof value !== 'string' || !value || value.startsWith('#')) return null;
  const origin = window.location.origin;
  try {
    const url = new URL(value, origin);
    if (url.origin === origin && /^https?:$/.test(url.protocol) && url.pathname !== '/') {
      return url.pathname + url.search + url.hash;
    }
  } catch {
    // The caller displays a missing file instead of an invalid URL.
  }
  return null;
}
