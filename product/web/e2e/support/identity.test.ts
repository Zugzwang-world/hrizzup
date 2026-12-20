import { describe, expect, it } from 'vitest';
import { isNoindex, judgeReads, type Read, randomCapitals, robotsOf } from './identity.ts';

/**
 * What the identity journeys judge with (docs/design/pages.md, section 12 and T19, T21), held to its rules without a deployment:
 * every rule can fail here, so a journey that passes on the preview is passing on a rule that works.
 */

const read = (sentAt: number, text: string, cache: string | undefined = 'HIT'): Read => ({
  sentAt,
  status: 200,
  cache,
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
  it('pass when the first new read was sent in time and said MISS, and every later one is new', () => {
    const reads = [
      read(0, 'old'),
      read(250, 'old'),
      read(500, 'new', 'MISS'),
      read(750, 'new'),
      read(6000, 'new'),
    ];
    expect(judgeReads(reads, isNew, true)).toEqual({ problems: [], firstNewMs: 500 });
  });

  it('fail when the first new read was sent after 1,500 ms', () => {
    const reads = [read(0, 'old'), read(1600, 'new', 'MISS')];
    const { problems } = judgeReads(reads, isNew, true);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain('1600 ms');
  });

  it('pass a first new read at exactly 1,500 ms', () => {
    expect(judgeReads([read(1500, 'new', 'MISS')], isNew, true).problems).toEqual([]);
  });

  it('fail when the first new read was a kept copy or one refreshed in the background, not a render', () => {
    for (const cache of ['HIT', 'STALE', 'REVALIDATED', undefined]) {
      const { problems } = judgeReads([read(200, 'new', cache)], isNew, true);
      expect(problems, String(cache)).toHaveLength(1);
      expect(problems[0]).toContain('not MISS');
    }
  });

  it('do not ask for MISS where there is no edge', () => {
    expect(judgeReads([read(200, 'new', undefined)], isNew, false).problems).toEqual([]);
  });

  it('fail when the old content comes back after the new, whatever the time', () => {
    const reads = [read(100, 'new', 'MISS'), read(350, 'old'), read(600, 'new'), read(5200, 'old')];
    const { problems } = judgeReads(reads, isNew, true);
    expect(problems).toHaveLength(2);
    expect(problems[0]).toContain('350 ms');
    expect(problems[1]).toContain('5200 ms');
  });

  it('fail when no read ever showed the new content', () => {
    expect(judgeReads([read(0, 'old'), read(250, 'old')], isNew, true)).toEqual({
      problems: ['none of 2 reads ever showed the new content'],
      firstNewMs: null,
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
