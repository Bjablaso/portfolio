import { useEffect, useState } from 'react';

/** Null on the server and first render, so the prerendered HTML always matches. */
export function useClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 10_000);
    return () => { clearTimeout(first); clearInterval(id); };
  }, []);
  return now;
}
