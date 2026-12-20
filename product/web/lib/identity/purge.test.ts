import { describe, expect, it, vi } from 'vitest';
import {
  type Purge,
  type PurgeDeps,
  purgePublicPages,
  purgeTags,
  RETRY_WAITS_MS,
  realPurgeDeps,
  SECOND_PURGE_MS,
} from './purge.ts';
import { acctTag, DIRECTORY_TAG, nameTag } from './tags.ts';
import { PAGE_READ_TIMEOUT_MS } from './timing.ts';

/**
 * The purge after a write's commit (design, test T5): which tags a write's answer clears, what each answer says to visitors,
 * the retries of the first purge and the one second purge, and what happens off Vercel. Vercel's and Next's own calls are
 * stood in for, with a clock that only records the waits, so the 200 ms, 1 s and 5 s are the code's numbers, not the test's.
 */

const ACCOUNT = '0196f1c8-7a2b-7c3d-8e4f-5a6b7c8d9e10';
const none: Purge = { account: null, names: [], directory: false };

/** The purge's own stand-ins: what is called, in order, and each wait asked for. */
function world(
  options: {
    onVercel?: boolean;
    failures?: number;
    alwaysFail?: boolean;
    secondFails?: boolean;
  } = {},
) {
  const log: string[] = [];
  const waits: number[] = [];
  const deleted: string[][] = [];
  const later: Promise<unknown>[] = [];
  const logged: [string, Record<string, unknown>][] = [];
  const revalidated: string[] = [];
  let failures = options.failures ?? 0;
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const deps: PurgeDeps = {
    onVercel: options.onVercel ?? true,
    deleteByTag: async (tags) => {
      deleted.push(tags);
      log.push('delete');
      if (options.alwaysFail || (options.secondFails && deleted.length > 1)) {
        throw new Error('Vercel said 429');
      }
      if (failures > 0) {
        failures--;
        throw new Error('Vercel said 500');
      }
    },
    revalidate: (tag) => {
      revalidated.push(tag);
    },
    later: (work) => {
      log.push('later');
      later.push(work);
    },
    // The retries' short waits pass at once; the second purge's long one waits until the test lets it go.
    sleep: (ms) => {
      waits.push(ms);
      log.push(`sleep ${ms}`);
      return ms === SECOND_PURGE_MS ? gate : Promise.resolve();
    },
    log: (message, detail) => {
      logged.push([message, detail]);
    },
  };
  return { deps, log, waits, deleted, later, logged, revalidated, release };
}

describe('the tags a write clears', () => {
  it('are the account’s, each name’s and the lists’, sorted, each once', () => {
    expect(
      purgeTags({ account: ACCOUNT, names: ['pim', 'old_pim', 'pim'], directory: true }),
    ).toEqual([acctTag(ACCOUNT), DIRECTORY_TAG, nameTag('old_pim'), nameTag('pim')].sort());
    expect(purgeTags({ account: null, names: ['pim'], directory: false })).toEqual([
      nameTag('pim'),
    ]);
    expect(purgeTags({ account: ACCOUNT, names: [], directory: false })).toEqual([
      acctTag(ACCOUNT),
    ]);
  });

  it('are none when nothing visitors see changed', () => {
    expect(purgeTags(none)).toEqual([]);
  });

  it('are spelled as the cache tags of a page are', () => {
    expect(nameTag('pim')).toBe('identity:name:pim');
    expect(acctTag(ACCOUNT)).toBe(`identity:acct:${ACCOUNT}`);
    expect(DIRECTORY_TAG).toBe('identity:directory');
  });
});

describe('with nothing to clear', () => {
  it('says unchanged, and calls nothing', async () => {
    const on = world();
    await expect(purgePublicPages(none, on.deps)).resolves.toBe('unchanged');
    expect(on.log).toEqual([]);
    const off = world({ onVercel: false });
    await expect(purgePublicPages(none, off.deps)).resolves.toBe('unchanged');
    expect(off.log).toEqual([]);
    expect(off.revalidated).toEqual([]);
  });
});

describe('on Vercel', () => {
  const purge: Purge = { account: ACCOUNT, names: ['pim'], directory: false };

  it('deletes every tag in one call, then once more 5 seconds later, and says updated', async () => {
    const on = world();
    await expect(purgePublicPages(purge, on.deps)).resolves.toBe('updated');
    const tags = [acctTag(ACCOUNT), nameTag('pim')].sort();
    expect(on.deleted).toEqual([tags]);
    // The second purge is scheduled, not yet run: it waits SECOND_PURGE_MS, then deletes the same tags, once.
    expect(on.log).toEqual(['delete', 'sleep 5000', 'later']);
    expect(on.deleted).toEqual([tags]);
    on.release();
    await Promise.all(on.later);
    expect(on.deleted).toEqual([tags, tags]);
    expect(on.waits).toEqual([SECOND_PURGE_MS]);
    expect(on.logged).toEqual([]);
  });

  it('answers before the second purge has run: the call never waits for it', async () => {
    const waiting = world();
    await expect(purgePublicPages(purge, waiting.deps)).resolves.toBe('updated');
    expect(waiting.deleted).toHaveLength(1);
    waiting.release();
    await Promise.all(waiting.later);
    expect(waiting.deleted).toHaveLength(2);
  });

  it('after two failures and then a success, says updated, having waited 200 and then 1,000 ms', async () => {
    const on = world({ failures: 2 });
    await expect(purgePublicPages(purge, on.deps)).resolves.toBe('updated');
    expect(RETRY_WAITS_MS).toEqual([200, 1000]);
    expect(on.deleted).toHaveLength(3);
    expect(on.log.slice(0, 5)).toEqual(['delete', 'sleep 200', 'delete', 'sleep 1000', 'delete']);
    expect(on.logged).toEqual([]);
    on.release();
    await Promise.all(on.later);
    expect(on.waits).toEqual([200, 1000, SECOND_PURGE_MS]);
  });

  it('after one failure and then a success, waits only 200 ms', async () => {
    const on = world({ failures: 1 });
    await expect(purgePublicPages(purge, on.deps)).resolves.toBe('updated');
    expect(on.log.slice(0, 3)).toEqual(['delete', 'sleep 200', 'delete']);
    expect(on.deleted).toHaveLength(2);
  });

  it('after three failures, logs the tags and the message once and says within_an_hour; the second purge still runs', async () => {
    const on = world({ alwaysFail: true });
    await expect(purgePublicPages(purge, on.deps)).resolves.toBe('within_an_hour');
    expect(on.deleted).toHaveLength(3);
    expect(on.logged).toEqual([
      [
        'identity purge failed',
        { tags: [acctTag(ACCOUNT), nameTag('pim')].sort(), message: 'Vercel said 429' },
      ],
    ]);
    expect(on.deleted).toHaveLength(3);
    on.release();
    await Promise.all(on.later);
    // The second purge is one try, never retried, and a failure of it is logged, never thrown.
    expect(on.deleted).toHaveLength(4);
    expect(on.waits).toEqual([200, 1000, SECOND_PURGE_MS]);
    expect(on.logged).toHaveLength(2);
    expect(on.logged[1]?.[0]).toBe('identity second purge failed');
  });

  it('never retries the second purge, and a failure of it changes nothing the call said', async () => {
    const on = world({ secondFails: true });
    await expect(purgePublicPages(purge, on.deps)).resolves.toBe('updated');
    on.release();
    await Promise.all(on.later);
    expect(on.deleted).toHaveLength(2);
    expect(on.logged.map(([message]) => message)).toEqual(['identity second purge failed']);
  });

  it('schedules exactly one second purge, in waitUntil', async () => {
    const on = world({ failures: 2 });
    await purgePublicPages(purge, on.deps);
    expect(on.later).toHaveLength(1);
  });

  it('logs no settings or names of people: only the tags and the error’s message', async () => {
    const on = world({ alwaysFail: true });
    await purgePublicPages(purge, on.deps);
    expect(JSON.stringify(on.logged[0])).not.toMatch(/settings|email/i);
  });

  it('clears the lists too when the write changes them', async () => {
    const on = world();
    await purgePublicPages({ account: ACCOUNT, names: ['pim'], directory: true }, on.deps);
    expect(on.deleted[0]).toContain(DIRECTORY_TAG);
  });
});

describe('off Vercel', () => {
  it('revalidates each tag with the cache expired at once, and says updated, with no second purge', async () => {
    const off = world({ onVercel: false });
    const purge: Purge = { account: ACCOUNT, names: ['pim', 'pim_old'], directory: false };
    await expect(purgePublicPages(purge, off.deps)).resolves.toBe('updated');
    expect(off.revalidated).toEqual(purgeTags(purge));
    expect(off.deleted).toEqual([]);
    expect(off.later).toEqual([]);
    expect(off.waits).toEqual([]);
  });

  it('uses Next’s revalidateTag with { expire: 0 }', async () => {
    vi.resetModules();
    const revalidateTag = vi.fn();
    vi.doMock('next/cache', () => ({ revalidateTag }));
    const { realPurgeDeps: fresh, purgePublicPages: purgeAgain } = await import('./purge.ts');
    await purgeAgain({ account: null, names: ['pim'], directory: false }, fresh({}));
    expect(revalidateTag).toHaveBeenCalledWith('identity:name:pim', { expire: 0 });
    vi.doUnmock('next/cache');
    vi.resetModules();
  });
});

describe('the real dependencies', () => {
  it('are on Vercel when VERCEL is set, and off it otherwise', () => {
    expect(realPurgeDeps({ VERCEL: '1' }).onVercel).toBe(true);
    expect(realPurgeDeps({}).onVercel).toBe(false);
  });
});

describe('the two times that are built on each other', () => {
  it('leave a render that read before the commit 2 seconds to draw and store: SECOND_PURGE_MS >= PAGE_READ_TIMEOUT_MS + 2000', () => {
    expect(PAGE_READ_TIMEOUT_MS).toBe(3000);
    expect(SECOND_PURGE_MS).toBe(5000);
    expect(SECOND_PURGE_MS).toBeGreaterThanOrEqual(PAGE_READ_TIMEOUT_MS + 2000);
  });
});
