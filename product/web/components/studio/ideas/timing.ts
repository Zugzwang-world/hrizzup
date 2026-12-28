/** When an idea may come by itself. Kept apart from the screen so that every rule here has its test. */

/** Never in the first minute. */
export const FIRST = 60_000;
/** After this long without a finger, a key or a scroll. */
export const QUIET = 10_000;
/** After so many times "Not now" nothing comes until something was changed. */
export const ENOUGH = 2;

export type Moment = {
  now: number;
  /** When the studio was opened. */
  opened: number;
  /** When anything was last touched, typed, scrolled or changed. */
  last: number;
  /** How often "Not now" was said since the last change by hand. */
  later: number;
  /** A finger is down, words are typed, a drawer is open, somebody's AI is at work, or nobody looks. */
  busy: boolean;
};

/** How long to wait before looking again; 0 means an idea may come now, null that only a touch or a change can bring one. */
export function waitFor({ now, opened, last, later, busy }: Moment): number | null {
  if (busy || later >= ENOUGH) return null;
  return Math.max(opened + FIRST - now, last + QUIET - now, 0);
}
