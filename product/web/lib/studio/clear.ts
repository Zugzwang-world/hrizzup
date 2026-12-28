import {
  type Purge,
  type PurgeDeps,
  purgePublicPages,
  realPurgeDeps,
} from '@/lib/identity/purge.ts';

/** When the edge didn't take it: once more after half a minute, two, and not quite four, so nothing hidden stays for an hour. */
const AGAIN_MS = [30_000, 90_000, 100_000] as const;

/** An edge that hasn't answered by then has not taken it. */
const ANSWERS_WITHIN_MS = 2000;

/**
 * Clears the copies of a public page that a change made old. Whether visitors see the change now; if not, it is tried again behind the
 * answer, for as long as the call may run (`maxDuration` in the route).
 */
export async function clearPages(
  purge: Purge,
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
  if ((await purgePublicPages(purge, deps)) !== 'within_an_hour') return true;
  const again = async () => {
    for (const wait of AGAIN_MS) {
      await deps.sleep(wait);
      if ((await purgePublicPages(purge, deps)) !== 'within_an_hour') return;
    }
  };
  deps.later(again());
  return false;
}
