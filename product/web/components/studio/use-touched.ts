import { useEffect, useRef } from 'react';

/**
 * Runs once, as soon as somebody touches the screen, points at it, or uses a key or a screen reader. Whoever only reads for a while
 * gets it after `after` milliseconds, so a phone that loses its connection later on has everything already.
 */
export function useTouched(does: (byHand: boolean) => void, after?: number): void {
  const latest = useRef(does);
  latest.current = does;
  useEffect(() => {
    const over = new AbortController();
    const runs = (byHand: boolean) => () => {
      over.abort();
      clearTimeout(later);
      latest.current(byHand);
    };
    const touched = runs(true);
    const later = after === undefined ? undefined : setTimeout(runs(false), after);
    for (const name of ['pointermove', 'pointerdown', 'keydown', 'focusin']) {
      window.addEventListener(name, touched, { passive: true, signal: over.signal });
    }
    return () => {
      over.abort();
      clearTimeout(later);
    };
  }, [after]);
}
