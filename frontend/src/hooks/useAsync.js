import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';

/**
 * Runs an async function and tracks { data, loading, error }.
 *   const { data, loading, reload } = useAsync(() => tripService.list(), []);
 * Pass { immediate: false } to only run when you call `run()` yourself.
 */
export function useAsync(fn, deps = [], { immediate = true, toastOnError = true } = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState(null);
  const latest = useRef(0); // a slow answer to an earlier call must not replace a newer one

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(async (...args) => {
    const call = ++latest.current;
    setLoading(true);
    setError(null);
    try {
      const result = await fn(...args);
      if (call === latest.current) setData(result);
      return result;
    } catch (err) {
      if (call !== latest.current) return;
      setError(err);
      if (toastOnError) toast.error(err.message);
    } finally {
      if (call === latest.current) setLoading(false);
    }
  }, deps);

  useEffect(() => {
    if (immediate) run();
  }, [run, immediate]);

  return { data, setData, loading, error, run, reload: run };
}
