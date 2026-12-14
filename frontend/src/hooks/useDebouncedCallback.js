import { useEffect, useMemo, useRef } from "react";

// Runs `callback` once, `delayMs` after the last call; cancel() stops it.
const useDebouncedCallback = (callback, delayMs) => {
  const timerRef = useRef(null);
  // Always the newest callback, so it sees the latest state.
  const callbackRef = useRef(callback);
  useEffect(() => {
    callbackRef.current = callback;
  });

  useEffect(() => () => clearTimeout(timerRef.current), []);

  return useMemo(
    () => ({
      run: (...args) => {
        clearTimeout(timerRef.current);
        timerRef.current = setTimeout(
          () => callbackRef.current(...args),
          delayMs,
        );
      },
      cancel: () => clearTimeout(timerRef.current),
    }),
    [delayMs],
  );
};

export default useDebouncedCallback;
