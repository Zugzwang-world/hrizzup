import { describe, expect, it } from 'vitest';
import { chance } from '../chance.ts';
import { PATTERNS } from '../knowledge/patterns.ts';
import { NOTHING_LEARNT } from '../pattern.ts';
import { type LearntWay, toPattern, WAYS } from '../ways.ts';
import { KINDS, LISTED } from '../words.ts';
import { exam, reachedBy } from './exam.ts';
import { brake, rehearse, rehearseNeedy } from './rehearse.ts';

/** Every kind of way somebody could teach, of the kinds that are things on a page. */
const POOL: readonly LearntWay[] = (() => {
  const kinds = KINDS.filter((kind) => !['whole page', 'background', 'people'].includes(kind));
  const ways: LearntWay[] = [];
  for (const [i, a] of kinds.entries()) {
    for (const b of kinds.slice(i + 1))
      for (const far of [0, 1] as const) ways.push(['beside', a, b, far, []]);
    for (const way of WAYS) ways.push(['band', a, way, 0, []]);
    for (const list of LISTED) ways.push(['pour', list, a, 0, []], ['beside', list, a, 0, []]);
    ways.push(['first', a, '', 0, []]);
  }
  return ways.filter((way) => toPattern(way));
})();

describe('a version that learnt what people truly do', () => {
  it.each([1, 10, 25, 100])(
    'has the same needs seen to as the written book: %i ways',
    (many) => {
      expect(POOL.length).toBeGreaterThan(300);
      for (let seed = 0; seed < 4; seed += 1) {
        const next = chance(`honest ${many} ${seed}`);
        const ways = POOL.map((way) => [next(), way] as const)
          .sort((a, b) => a[0] - b[0])
          .slice(0, many)
          .map(([, way]) => way);
        const version = brake({ version: 0, ways, dose: {}, reach: 1, struck: [] });
        expect(exam(version), `seed ${seed}`).toEqual([]);
      }
    },
    60_000,
  );

  it('is turned back when it pushes what pages are missing aside, as one that spoils every need does', () => {
    const needs = new Set(rehearseNeedy(NOTHING_LEARNT, 8).flatMap(({ panel }) => panel.needs));
    expect(needs.size).toBeGreaterThan(6);
    // Everything we wrote for something else offered forty times as often, so the needs hardly come up.
    const crowded = Object.fromEntries(
      PATTERNS.filter(({ id }) => !needs.has(id)).map(({ id }) => [id, 40]),
    );
    const spoilt = { ...NOTHING_LEARNT, dose: crowded };
    const [written, now] = [NOTHING_LEARNT, spoilt].map((version) =>
      reachedBy(rehearse(version, 8), version, rehearseNeedy(version, 8)),
    ) as [ReturnType<typeof reachedBy>, ReturnType<typeof reachedBy>];
    expect(now.needs / written.needs).toBeLessThan(0.8);
    expect(exam(spoilt).join(' ')).toMatch(/fewer needs/);
  });
});
