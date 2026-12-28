import { useEffect, useRef } from 'react';

/** Whatever shows that somebody is here and not only a page being loaded. An element's frame waits for the same. */
const STIRS = ['pointermove', 'pointerdown', 'scroll', 'keydown'] as const;

/**
 * Does something once somebody is here, so that a visit costs nothing before it is one. Once more when they come back to this page as
 * they left it, perhaps with a page of their own by now, and when the connection is there again. What it answers does it at once.
 */
export function useWhenHere(what: () => void): () => void {
  const latest = useRef(what);
  latest.current = what;
  const done = useRef(false);
  const once = useRef(() => {
    if (done.current) return;
    done.current = true;
    latest.current();
  }).current;

  useEffect(() => {
    const again = () => {
      done.current = false;
      once();
    };
    const shown = ({ persisted }: PageTransitionEvent) => persisted && again();
    for (const stir of STIRS) window.addEventListener(stir, once, { passive: true });
    window.addEventListener('pageshow', shown);
    window.addEventListener('online', again);
    return () => {
      for (const stir of STIRS) window.removeEventListener(stir, once);
      window.removeEventListener('pageshow', shown);
      window.removeEventListener('online', again);
    };
  }, [once]);
  return once;
}
