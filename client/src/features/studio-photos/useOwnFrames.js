import { useEffect, useState } from 'react';
import { tokenKey } from '../../auth/session.js';
import { galleryApiPath } from '../customer-gallery/api.js';

const MAX_FRAMES = 3;

// Finds up to three preview photos the studio uploaded for this customer and loads them as
// blob URLs (preview files need the Bearer token). Returns null while loading or when there are none,
// so the photo corner keeps its demo photos.
export function useOwnFrames(request, bookings) {
  const [frames, setFrames] = useState(null);
  const ids = (bookings ?? []).filter(booking => booking.payment?.depositStatus === 'paid').map(booking => booking.id).slice(0, 3);
  const key = ids.join(',');

  useEffect(() => {
    if (!request || !key) return undefined;
    const controller = new AbortController();
    const urls = [];
    async function load() {
      const found = [];
      for (const id of key.split(',')) {
        if (found.length >= MAX_FRAMES) break;
        try {
          const gallery = await request(galleryApiPath(id), { signal: controller.signal });
          for (const photo of gallery?.photos ?? []) {
            if (found.length >= MAX_FRAMES) break;
            found.push({ bookingId: id, ...photo });
          }
        } catch {
          if (controller.signal.aborted) return;
        }
      }
      const token = window.localStorage.getItem(tokenKey);
      const loaded = [];
      for (const photo of found) {
        try {
          const response = await fetch(photo.url, { headers: { Authorization: `Bearer ${token}` }, signal: controller.signal });
          if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')) continue;
          const src = URL.createObjectURL(await response.blob());
          urls.push(src);
          loaded.push({ src, own: true, title: `Ảnh preview ${photo.bookingId}`, alt: photo.alt || `Ảnh preview của lịch chụp ${photo.bookingId}` });
        } catch {
          if (controller.signal.aborted) return;
        }
      }
      if (!controller.signal.aborted && loaded.length) setFrames(loaded);
    }
    void load();
    return () => {
      controller.abort();
      urls.forEach(url => URL.revokeObjectURL(url));
    };
  }, [request, key]);

  return frames;
}
