import { describe, expect, it } from 'vitest';
import {
  describeRead,
  FIRST_NEW_WITHIN_MS,
  isNoindex,
  judgeReads,
  type Read,
  randomCapitals,
  robotsOf,
  SETTLED_FROM_MS,
} from './identity.ts';

/**
 * What the identity journeys judge with (docs/design/pages.md, section 12 and T19, T21), held to its rules without a deployment:
 * every rule can fail here, so a journey that passes on the preview is passing on a rule that works.
 */

/** A read. `null` is a header the answer didn't have (a default would stand in for `undefined`). */
const read = (
  sentAt: number,
  text: string,
  cache: string | null = 'HIT',
  id: string | null = 'bom1::abc12-1',
  age: string | null = '0',
): Read => ({
  sentAt,
  status: 200,
  cache: cache ?? undefined,
  id: id ?? undefined,
  age: age ?? undefined,
  text,
});
const isNew = (r: Read) => r.text === 'new';

describe('the robots rule of a page', () => {
  it('is read from the meta tag, whatever the order of its attributes', () => {
    expect(robotsOf('<head><meta name="robots" content="noindex"/></head>')).toEqual(['noindex']);
    expect(robotsOf('<meta content="noindex, nofollow" name="robots">')).toEqual([
      'noindex',
      'nofollow',
    ]);
    expect(
      robotsOf(
        '<meta name="viewport" content="width=device-width"><meta name="robots" content="Index,Follow">',
      ),
    ).toEqual(['index', 'follow']);
  });

  it('is null for a page with none, and a page with none is not noindex', () => {
    expect(robotsOf('<head><meta name="description" content="noindex"/></head>')).toBeNull();
    expect(isNoindex('<head><title>x</title></head>')).toBe(false);
    expect(isNoindex('<meta name="robots" content="noindex"/>')).toBe(true);
    expect(isNoindex('<meta name="robots" content="index, follow"/>')).toBe(false);
    // The word in the page's own text is not a rule.
    expect(isNoindex('<p>noindex</p>')).toBe(false);
  });
});

describe('the reads that follow a write', () => {
  it('state the rule in numbers: 1,500 ms for the first new read, 2,000 ms for the edge to settle', () => {
    expect(FIRST_NEW_WITHIN_MS).toBe(1500);
    expect(SETTLED_FROM_MS).toBe(2000);
  });

  it('pass when the first new read was sent in time and said MISS, and every later one is new', () => {
    const reads = [
      read(0, 'old'),
      read(250, 'old'),
      read(500, 'new', 'MISS'),
      read(750, 'new'),
      read(6000, 'new'),
    ];
    expect(judgeReads(reads, isNew, true)).toEqual({
      problems: [],
      firstNewMs: 500,
      flipBacks: [],
    });
  });

  describe('R1: the first new read', () => {
    it('is a fresh render: REVALIDATED (what Vercel documents after a delete) and MISS both pass', () => {
      for (const cache of ['REVALIDATED', 'MISS']) {
        expect(judgeReads([read(200, 'new', cache)], isNew, true).problems, cache).toEqual([]);
      }
    });

    it('fails when it was a kept copy or one refreshed in the background, or said nothing, naming the value', () => {
      for (const cache of ['HIT', 'STALE', 'PRERENDER', null]) {
        const { problems } = judgeReads([read(200, 'new', cache)], isNew, true);
        expect(problems, String(cache)).toHaveLength(1);
        expect(problems[0]).toContain('not REVALIDATED or MISS');
        expect(problems[0]).toContain(`x-vercel-cache: ${cache ?? 'nothing'}`);
      }
    });

    it('fails when it was sent after 1,500 ms', () => {
      const reads = [read(0, 'old'), read(1600, 'new', 'MISS')];
      const { problems } = judgeReads(reads, isNew, true);
      expect(problems).toHaveLength(1);
      expect(problems[0]).toContain('1600 ms');
    });

    it('passes at exactly 1,500 ms', () => {
      expect(judgeReads([read(1500, 'new', 'REVALIDATED')], isNew, true).problems).toEqual([]);
      expect(judgeReads([read(1501, 'new', 'REVALIDATED')], isNew, true).problems).toHaveLength(1);
    });

    it('asks for no cache word where there is no edge', () => {
      expect(judgeReads([read(200, 'new', null)], isNew, false).problems).toEqual([]);
      expect(judgeReads([read(200, 'new', 'HIT')], isNew, false).problems).toEqual([]);
    });

    it('fails on its time off the edge too', () => {
      expect(judgeReads([read(1600, 'new', null)], isNew, false).problems).toHaveLength(1);
    });
  });

  describe('R2: from 2,000 ms on, the edge shows the new content', () => {
    it('passes old content at 1,999 ms (a flip-back) and fails it at 2,000 ms', () => {
      const early = judgeReads([read(100, 'new', 'MISS'), read(1999, 'old', 'HIT')], isNew, true);
      expect(early.problems).toEqual([]);
      expect(early.flipBacks).toHaveLength(1);
      const late = judgeReads([read(100, 'new', 'MISS'), read(2000, 'old', 'HIT')], isNew, true);
      expect(late.problems).toHaveLength(1);
      expect(late.problems[0]).toContain('2000 ms after the write');
      expect(late.problems[0]).toContain('2000 ms or more after it');
      expect(late.flipBacks).toEqual([]);
    });

    it('fails old content after the second purge, at 5 seconds, and passes a fresh read there', () => {
      const old = judgeReads([read(100, 'new', 'MISS'), read(5200, 'old')], isNew, true);
      expect(old.problems).toHaveLength(1);
      expect(old.problems[0]).toContain('5200 ms');
      const fresh = judgeReads(
        [read(100, 'new', 'MISS'), read(5200, 'new', 'REVALIDATED')],
        isNew,
        true,
      );
      expect(fresh.problems).toEqual([]);
    });

    it('names the cache word, the machine and the age of the read that failed it', () => {
      const { problems } = judgeReads(
        [read(100, 'new', 'MISS'), read(2500, 'old', 'STALE', 'fra1::iad1::zz9-7', '12')],
        isNew,
        true,
      );
      expect(problems[0]).toContain('(STALE, fra1::iad1::zz9-7, age 12)');
    });

    it('asks the strict rule off the edge: old content after new is a problem at any time', () => {
      const reads = [read(100, 'new', null), read(350, 'old', null)];
      const { problems, flipBacks } = judgeReads(reads, isNew, false);
      expect(problems).toHaveLength(1);
      expect(problems[0]).toContain('350 ms');
      expect(flipBacks).toEqual([]);
    });
  });

  describe('R3: every earlier flip-back is reported, never dropped', () => {
    it('returns each read of the old content after a new one, before 2,000 ms, with its headers', () => {
      const reads = [
        read(100, 'new', 'REVALIDATED', 'bom1::a-1', '0'),
        read(350, 'old', 'STALE', 'bom1::b-2', '41'),
        read(600, 'new', 'HIT', 'bom1::a-3', '0'),
        read(1999, 'old', 'HIT', 'sin1::c-4', '57'),
        read(2250, 'new', 'HIT'),
      ];
      const { problems, flipBacks, firstNewMs } = judgeReads(reads, isNew, true);
      expect(problems).toEqual([]);
      expect(firstNewMs).toBe(100);
      expect(flipBacks).toEqual([reads[1], reads[3]]);
      expect(flipBacks.map(describeRead)).toEqual([
        'STALE, bom1::b-2, age 41',
        'HIT, sin1::c-4, age 57',
      ]);
    });

    it('returns none when nothing flipped back, and none for old reads before the first new one', () => {
      const reads = [read(0, 'old'), read(250, 'old'), read(500, 'new', 'MISS'), read(750, 'new')];
      expect(judgeReads(reads, isNew, true).flipBacks).toEqual([]);
    });
  });

  it('fail when no read ever showed the new content', () => {
    expect(judgeReads([read(0, 'old'), read(250, 'old')], isNew, true)).toEqual({
      problems: ['none of 2 reads ever showed the new content'],
      firstNewMs: null,
      flipBacks: [],
    });
    expect(judgeReads([], isNew, true).problems).toHaveLength(1);
  });

  it('accept old reads before the first new one, however many', () => {
    const reads = [
      ...Array.from({ length: 4 }, (_, i) => read(i * 250, 'old')),
      read(1000, 'new', 'MISS'),
      read(1250, 'new'),
    ];
    expect(judgeReads(reads, isNew, true).problems).toEqual([]);
  });

  it('report a read with no edge headers plainly', () => {
    expect(describeRead({ cache: undefined, id: undefined, age: undefined })).toBe(
      'no x-vercel-cache, no x-vercel-id, age none',
    );
  });
});

describe('a random capitalisation', () => {
  it('always has a capital in it, keeps every other character, and is not the text itself', () => {
    for (let i = 0; i < 300; i++) {
      const made = randomCapitals('roundabout_radio');
      expect(made.toLowerCase()).toBe('roundabout_radio');
      expect(made).not.toBe('roundabout_radio');
      expect(made).toMatch(/[A-Z]/);
    }
  });

  it('forces a capital when the draw gives none, and varies with the draw', () => {
    expect(randomCapitals('abc', () => 0.99)).toMatch(/^[a-z]*[A-Z][a-z]*$/);
    expect(randomCapitals('abc', () => 0)).toBe('ABC');
    const seen = new Set(Array.from({ length: 200 }, () => randomCapitals('roundabout_radio')));
    expect(seen.size).toBeGreaterThan(50);
  });

  it('refuses text with nothing to capitalise', () => {
    expect(() => randomCapitals('123_')).toThrow();
  });
});
