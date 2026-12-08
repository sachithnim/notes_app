import { useEffect, useMemo, useRef } from "react";

// Waits until calls stop for `delayMs`, then runs `callback` once with the
// last arguments. Used for search-as-you-type: one request per pause in
// typing, not one per key press.
//   const search = useDebouncedCallback((text) => load(text), 300);
//   search.run(text);   // (re)start the timer
//   search.cancel();    // e.g. when Enter searches right away
const useDebouncedCallback = (callback, delayMs) => {
  const timerRef = useRef(null);
  // Always call the newest callback, so it sees the latest state (sort, view).
  const callbackRef = useRef(callback);
  useEffect(() => {
    callbackRef.current = callback;
  });

  // Don't fire after the component is gone.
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
