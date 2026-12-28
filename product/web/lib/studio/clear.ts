import {
  type Purge,
  type PurgeDeps,
  purgePublicPages,
  purgeTags,
  realPurgeDeps,
  SECOND_PURGE_MS,
} from '@/lib/identity/purge.ts';

/** When the edge didn't take it: once more after half a minute, two, and not quite four, so nothing hidden stays for an hour. */
const AGAIN_MS = [30_000, 90_000, 100_000] as const;

/**
 * A copy drawn just before the change can be put away just after the clearing. It is cleared again after this long, inside the three
 * seconds a change may take (and five seconds after the change, by `purgePublicPages`, for one that took longer to draw).
 */
const LATE_COPY_MS = 1500;
/** Then the last clearing of all has been, `purgePublicPages`' own. */
const LAST_MS = SECOND_PURGE_MS + 500;

/** An edge that hasn't answered by then has not taken it. */
const ANSWERS_WITHIN_MS = 2000;

/**
 * Clears the copies of a public page that a change made old. Whether visitors see the change now; if not, it is tried again behind the
 * answer, for as long as the call may run (`maxDuration` in the route). After each clearing `draw` asks for the page before any visitor
 * does (`redraw.ts` says why).
 */
export async function clearPages(
  purge: Purge,
  draw: () => Promise<void>,
  real: PurgeDeps = realPurgeDeps(),
): Promise<boolean> {
  const late = async () => {
    await real.sleep(ANSWERS_WITHIN_MS);
    throw new Error('The edge did not answer');
  };
  const deps: PurgeDeps = {
    ...real,
    deleteByTag: (tags) => Promise.race([real.deleteByTag(tags), late()]),
  };
  const settle = async () => {
    const first = draw();
    await deps.sleep(LATE_COPY_MS);
    await deps
      .deleteByTag(purgeTags(purge))
      .catch(() => deps.log('a late copy was not cleared', {}));
    await Promise.all([first, draw()]);
    await deps.sleep(LAST_MS - LATE_COPY_MS);
    await draw();
  };
  const seen = await purgePublicPages(purge, deps);
  if (seen === 'unchanged') return true;
  if (seen === 'updated') {
    if (deps.onVercel) deps.later(settle());
    return true;
  }
  const again = async () => {
    for (const wait of AGAIN_MS) {
      await deps.sleep(wait);
      if ((await purgePublicPages(purge, deps)) !== 'within_an_hour') return settle();
    }
  };
  deps.later(again());
  return false;
}
