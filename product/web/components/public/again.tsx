'use client';

import { useEffect } from 'react';

/**
 * A browser may keep a private page for its Back button, whatever it was told, and show it after the link was closed: then it is asked
 * for again.
 */
export function AskAgain() {
  useEffect(() => {
    const look = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
    };
    window.addEventListener('pageshow', look);
    return () => window.removeEventListener('pageshow', look);
  }, []);
  return null;
}
