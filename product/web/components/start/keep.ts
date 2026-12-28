import type { Givens } from './way.ts';

/** What this browser tab remembers of somebody coming in, so a reload or a wrong tap loses nothing. Nothing of it is sent anywhere. */
export type Kept = { givens: Givens; round: number; notMe?: boolean };

const at = (way: string) => `hrizzup.start.${way}`;

export function kept(way: string): Kept | null {
  try {
    const found = JSON.parse(sessionStorage.getItem(at(way)) ?? 'null');
    return found && typeof found.givens === 'object' && typeof found.round === 'number'
      ? found
      : null;
  } catch {
    return null;
  }
}

/**
 * How much of it was kept. A photo too large for this browser's store is left out, so that it never takes the words down with it. A
 * forbidden store isn't the end either: everything is still on the screen.
 */
export function keep(way: string, what: Kept): 'all' | 'words' | 'nothing' {
  const put = (givens: Givens) =>
    sessionStorage.setItem(at(way), JSON.stringify({ ...what, givens }));
  try {
    put(what.givens);
    return 'all';
  } catch {
    try {
      const words = Object.entries(what.givens).filter(([, given]) => !given?.photo);
      put(Object.fromEntries(words));
      return 'words';
    } catch {
      return 'nothing';
    }
  }
}
