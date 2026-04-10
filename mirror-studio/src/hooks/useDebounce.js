import { useRef, useCallback } from 'react';

/**
 * useDebounce — Returns a debounced version of a callback.
 * Used for auto-syncing editor changes to S3.
 */
export function useDebounce(callback, delay = 1500) {
  const timerRef = useRef(null);

  const debouncedFn = useCallback(
    (...args) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        callback(...args);
      }, delay);
    },
    [callback, delay]
  );

  const cancel = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  return [debouncedFn, cancel];
}
