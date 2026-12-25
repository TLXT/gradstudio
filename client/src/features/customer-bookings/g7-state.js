import { useEffect, useRef, useState } from 'react';

// Read the current resource again on route entry or Retry.
export function useResource(request, path) {
  const [revision, setRevision] = useState(0);
  const [snapshot, setSnapshot] = useState(null);

  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    const key = { path, request, revision };

    async function read() {
      try {
        const data = await request(path, { signal: controller.signal });
        if (!controller.signal.aborted) setSnapshot({ ...key, status: 'ready', data });
      } catch (error) {
        if (!controller.signal.aborted) setSnapshot({ ...key, status: 'error', error });
      }
    }

    // StrictMode can clean up an effect before the request starts.
    queueMicrotask(() => {
      if (!controller.signal.aborted) void read();
    });
    return () => controller.abort();
  }, [path, request, revision]);

  const current = snapshot && snapshot.path === path && snapshot.request === request && snapshot.revision === revision;
  return {
    ...(current ? snapshot : { status: 'loading' }),
    retry: () => setRevision((value) => value + 1),
  };
}

export function useMutation() {
  const active = useRef(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => () => active.current?.abort(), []);

  async function run(action, onSuccess) {
    if (active.current) return;

    const controller = new AbortController();
    active.current = controller;
    setError(null);
    setPending(true);
    try {
      const data = await action(controller.signal);
      if (!controller.signal.aborted) onSuccess(data);
    } catch (failure) {
      if (!controller.signal.aborted) setError(failure);
    } finally {
      active.current = null;
      if (!controller.signal.aborted) setPending(false);
    }
  }

  return { error, pending, run };
}
