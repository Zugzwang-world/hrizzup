import { useSyncExternalStore } from 'react';

const WIDE = '(min-width: 900px)';
const listen = (changed: () => void) => {
  const query = window.matchMedia(WIDE);
  query.addEventListener('change', changed);
  return () => query.removeEventListener('change', changed);
};

/** A laptop: the tools stand at the left and a drawer is a panel beside the page. The same width is written in the styles. */
export const useWide = (): boolean =>
  useSyncExternalStore(
    listen,
    () => window.matchMedia(WIDE).matches,
    () => false,
  );
