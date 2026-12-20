import { getCacheControlHeader } from 'next/dist/server/lib/cache-control.js';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import config from '../../next.config.ts';

/**
 * The one life of every identity answer's copy, and what hands it to the copies (docs/design/pages.md, section 3.1, rules 4 and 5;
 * docs/design/pages-preview.md, section C). Next.js sends `s-maxage=<life>, stale-while-revalidate=<expireTime - life>` for a page,
 * so a life equal to the site's `expireTime` leaves no window in which a copy may be served `STALE`: a copy past its life, or one a
 * purge deleted, can only be refreshed in the foreground. Held here against Next.js's own header writer, so a change to either
 * number, or to Next.js's rule, fails here instead of on a preview.
 */

const order: string[] = [];
const cached = vi.fn();
const cacheTags = vi.fn(async (_tags: string[]) => {});

vi.mock('next/cache', () => ({
  unstable_cache:
    (fn: () => Promise<boolean>, key: string[], options: { tags: string[]; revalidate: number }) =>
    async () => {
      order.push('cache');
      cached(key, options);
      return fn();
    },
}));
vi.mock('@vercel/functions', () => ({
  addCacheTag: async (tags: string[]) => {
    order.push('addCacheTag');
    return cacheTags(tags);
  },
}));

const tags = await import('./tags.ts');

beforeEach(() => {
  vi.clearAllMocks();
  order.length = 0;
});

describe("every identity answer's one life", () => {
  it("is the site's `expireTime`, an hour", () => {
    expect(tags.PAGE_LIFE_SECONDS).toBe(3600);
    expect(tags.PAGE_LIFE_SECONDS).toBe(config.expireTime);
  });

  it('is the only life: a minute for a missing page or a redirect is gone', () => {
    expect(tags).not.toHaveProperty('MISSING_LIFE_SECONDS');
    expect(Object.keys(tags).filter((name) => /LIFE/.test(name))).toEqual(['PAGE_LIFE_SECONDS']);
  });

  it('is sent with no `stale-while-revalidate`, which is what the edge gets from Next.js', () => {
    const header = getCacheControlHeader({
      revalidate: tags.PAGE_LIFE_SECONDS,
      expire: config.expireTime,
    });
    expect(header).toBe('s-maxage=3600');
    expect(header).not.toContain('stale-while-revalidate');
  });

  it('would carry one if the life were shorter than `expireTime`: the check can fail', () => {
    // The life a missing page had (60): 3,540 seconds in which a copy past its life is served `STALE`.
    expect(getCacheControlHeader({ revalidate: 60, expire: config.expireTime })).toBe(
      's-maxage=60, stale-while-revalidate=3540',
    );
  });
});

describe('tagging a page', () => {
  it('does nothing without tags: no cache entry and no edge tag', async () => {
    await tags.tagPage([]);
    expect(cached).not.toHaveBeenCalled();
    expect(cacheTags).not.toHaveBeenCalled();
    expect(order).toEqual([]);
  });

  it("gives Next.js's cache the tags and the one life, then the edge the tags, in that order", async () => {
    const names = ['identity:name:pim', 'identity:acct:019a6b3c-0000-7000-8000-000000000001'];
    await tags.tagPage(names);
    expect(cached).toHaveBeenCalledExactlyOnceWith(['identity-page', ...names], {
      tags: names,
      revalidate: 3600,
    });
    expect(cacheTags).toHaveBeenCalledExactlyOnceWith(names);
    expect(order).toEqual(['cache', 'addCacheTag']);
  });

  it('takes tags only: it has no parameter for a life', () => {
    expect(tags.tagPage.length).toBe(1);
  });
});
