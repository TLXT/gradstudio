import { useEffect, useState } from 'react';
import { tokenKey } from '../../auth/session.js';
import { localFilePath } from '../customer-gallery/api.js';

// Use the same gallery response as the booking actions. Only preview files need a Bearer token.
export function useOwnFrames(gallery) {
  const [result, setResult] = useState(null);
  useEffect(() => {
    if (!gallery?.photos.length) return;
    const controller = new AbortController();
    const urls = [];
    async function load() {
      const frames = [];
      for (const photo of gallery.photos.slice(0, 3)) {
        try {
          let src = localFilePath(photo.url);
          if (!src) continue;
          if (src.startsWith('/api/previews/')) {
            const token = localStorage.getItem(tokenKey);
            const response = await fetch(src, {
              headers: { Authorization: 'Bearer ' + token },
              signal: controller.signal,
            });
            if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')) continue;
            const blob = await response.blob();
            if (controller.signal.aborted) return;
            src = URL.createObjectURL(blob);
            urls.push(src);
          }
          frames.push({
            src,
            id: photo.id,
            own: true,
            demo: src.startsWith('/demo/'),
            title: photo.alt || 'Ảnh ' + gallery.bookingId,
          });
        } catch {
          if (controller.signal.aborted) return;
        }
      }
      if (!controller.signal.aborted) setResult({ gallery, frames });
    }
    void load();
    return () => {
      controller.abort();
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [gallery]);
  return result?.gallery === gallery ? result?.frames : null;
}
