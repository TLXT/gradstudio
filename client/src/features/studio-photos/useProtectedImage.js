import { useEffect, useState } from 'react';
import { tokenKey } from '../../auth/session.js';

// Preview files need the Bearer token, which an <img> cannot send: fetch them and show a blob URL.
// Other same-origin paths are returned as they are. Returns { src, failed }.
export function useProtectedImage(path) {
  const secured = typeof path === 'string' && path.startsWith('/api/previews/');
  const [loaded, setLoaded] = useState({ path: null, src: null, failed: false });

  useEffect(() => {
    if (!secured) return undefined;
    const controller = new AbortController();
    let objectUrl = null;
    async function load() {
      try {
        const token = window.localStorage.getItem(tokenKey);
        const response = await fetch(path, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });
        if (!response.ok || !response.headers.get('content-type')?.startsWith('image/'))
          throw new Error('not an image');
        objectUrl = URL.createObjectURL(await response.blob());
        if (controller.signal.aborted) URL.revokeObjectURL(objectUrl);
        else setLoaded({ path, src: objectUrl, failed: false });
      } catch {
        if (!controller.signal.aborted) setLoaded({ path, src: null, failed: true });
      }
    }
    void load();
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [path, secured]);

  if (!secured) return { src: path, failed: false };
  return loaded.path === path ? loaded : { src: null, failed: false };
}
