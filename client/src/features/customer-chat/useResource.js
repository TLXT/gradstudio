import { useCallback, useEffect, useRef, useState } from 'react';
export function useResource(loader) {
  const [tick, setTick] = useState(0);
  const [result, setResult] = useState({ status: 'loading', data: null, error: null });
  const epoch = useRef(0),
    active = useRef(null),
    busy = useRef(false);
  const reload = useCallback((force = false) => {
    if (busy.current && force !== true) return;
    epoch.current++;
    active.current?.abort();
    busy.current = true;
    setTick((value) => value + 1);
  }, []);
  useEffect(() => {
    const current = ++epoch.current,
      controller = new AbortController();
    active.current = controller;
    busy.current = true;
    setResult((previous) => ({ ...previous, status: 'loading', error: null }));
    loader(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted && current === epoch.current) setResult({ status: 'ready', data, error: null });
      })
      .catch((error) => {
        if (!controller.signal.aborted && current === epoch.current)
          setResult((previous) => ({ ...previous, status: 'error', error }));
      })
      .finally(() => {
        if (current === epoch.current) busy.current = false;
      });
    return () => controller.abort();
  }, [loader, tick]);
  return { ...result, reload };
}
