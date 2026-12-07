import { useEffect, useState } from "react";

// The current time, refreshed every `intervalMs`. Components that show
// relative times ("5 minutes ago") use it so the text stays up to date,
// and so rendering never reads the clock directly (render must be pure).
const useNow = (intervalMs = 60_000) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);

  return now;
};

export default useNow;
