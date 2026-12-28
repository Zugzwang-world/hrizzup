import { useEffect, useRef } from 'react';

/** Runs once, as soon as somebody touches the screen, points at it or uses a key. */
export function useTouched(does: () => void): void {
  const latest = useRef(does);
  latest.current = does;
  useEffect(() => {
    const over = new AbortController();
    const touched = () => {
      over.abort();
      latest.current();
    };
    for (const name of ['pointermove', 'pointerdown', 'keydown']) {
      window.addEventListener(name, touched, { passive: true, signal: over.signal });
    }
    return () => over.abort();
  }, []);
}
