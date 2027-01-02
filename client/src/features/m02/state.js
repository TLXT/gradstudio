import { useCallback, useEffect, useRef, useState } from 'react';

const emptyLoad = { status: 'idle', data: null, error: null };

export function useResource(read, path, { background = false, refreshKey } = {}) {
  const [snapshot, setSnapshot] = useState({ path: null, ...emptyLoad });
  const [revision, setRevision] = useState(0);
  const reload = useCallback(() => setRevision((value) => value + 1), []);

  useEffect(() => {
    if (!path) return undefined;
    const controller = new AbortController();
    setSnapshot((previous) => ({
      path,
      status: 'loading',
      data: previous.path === path ? previous.data : null,
      error: null,
    }));
    Promise.resolve()
      .then(() => {
        if (!controller.signal.aborted) return read(path, { signal: controller.signal });
        return undefined;
      })
      .then((data) => {
        if (!controller.signal.aborted) setSnapshot({ path, status: 'ready', data, error: null });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        const canKeepData = background && ![401, 403, 404].includes(error?.status);
        setSnapshot((previous) => ({
          path,
          status: 'error',
          data: canKeepData && previous.path === path ? previous.data : null,
          error,
        }));
      });
    return () => controller.abort();
  }, [read, path, revision, background, refreshKey]);

  if (!path) return { ...emptyLoad, reload };
  return snapshot.path === path ? { ...snapshot, background, reload } : { ...emptyLoad, status: 'loading', reload };
}

export function useAction() {
  const running = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState('');

  function clear() {
    setError(null);
    setNotice('');
  }

  function invalidate(fieldErrors, message = 'Kiểm tra các trường được đánh dấu.') {
    setNotice('');
    setError({ message, fieldErrors });
  }

  async function run(action, success = '') {
    if (running.current) return false;
    running.current = true;
    setPending(true);
    clear();
    try {
      await action();
      setNotice(success);
      return true;
    } catch (failure) {
      setError(failure);
      return false;
    } finally {
      running.current = false;
      setPending(false);
    }
  }

  return { pending, error, notice, clear, invalidate, run };
}

export function fieldsOf(error) {
  return error?.fieldErrors ?? error?.body?.fieldErrors ?? {};
}

export function conflictsOf(error) {
  return error?.conflicts ?? error?.body?.conflicts ?? [];
}

export function errorMessage(error) {
  return error?.body?.message || error?.message || 'Có lỗi khi tải dữ liệu. Vui lòng thử lại.';
}
