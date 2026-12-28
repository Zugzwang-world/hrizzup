import { apply as applyOps, type Page, pageSchema } from '@hrizzup/page';
import { describe, expect, it } from 'vitest';
import { ODD } from '../fixtures/odd.ts';
import { PATTERNS } from '../knowledge/patterns.ts';
import type { PageLike } from '../page.ts';
import { NEEDS } from '../panel/needs.ts';
import { PANEL } from '../panel/panel.ts';
import { SHELF } from '../panel/shelf.ts';
import { NOTHING_LEARNT } from '../pattern.ts';
import { choose, ideasOn, open } from '../suggest.ts';
import type { LearntWay } from '../ways.ts';
import { ENOUGH, exam, needsMet, reachedBy, reachesLess, tooOften } from './exam.ts';
import { MOST_SHARE, rehearse, rehearseNeedy, stage, type Trial } from './rehearse.ts';

const trials = rehearse(NOTHING_LEARNT, 8);
const visits = rehearseNeedy(NOTHING_LEARNT, 8);
/** Each page after each idea, carried out once for all the tests here. */
const carried: Parameters<typeof needsMet>[2] = new Map();
const written = reachedBy(trials, NOTHING_LEARNT, visits, carried);
const full = (page: PageLike) => ({ v: 2, open: true, ...page }) as unknown as Page;

describe('the exam’s needs', () => {
  it('belong to the panel’s pages, are all written down, and are false of a page nothing was done to', () => {
    const needy = PANEL.filter(({ needs }) => needs.length > 0);
    expect(needy.length).toBeGreaterThan(10);
    for (const { id, page, needs } of needy)
      for (const need of needs) {
        expect(NEEDS[need], `${id} ${need}`).toBeDefined();
        expect(NEEDS[need]?.(page, page), `${id} ${need}`).toBe(false);
      }
    // The pages a version is tried on are only those with something missing, many times over.
    expect(new Set(visits.map(({ panel }) => panel.id)).size).toBe(needy.length);
    expect(visits.length).toBe(needy.length * 64);
  });

  it('are met by what is on the page afterwards, whatever the idea that did it is called', () => {
    const page = PANEL.find(({ id }) => id === 'bakery-1')?.page as PageLike;
    const [first] = page.bands;
    const band = first?.id ?? '';
    const facts = {
      id: 't_facts001',
      band,
      is: 'own/facts',
      ver: 1,
      fill: {},
      look: {},
    };
    const after = applyOps(full(page), [
      { do: 'add', in: 'things', one: facts, after: null },
    ] as never).page as unknown as PageLike;
    expect(NEEDS['hours-shown']?.(page, after)).toBe(true);
    // The hours were what was missing and the list was not: one idea sees to one need, not to both.
    expect(NEEDS['list-shown']?.(page, after)).toBe(false);
    // What stands somewhere else, or was there before, meets nothing.
    expect(NEEDS['hours-shown']?.(after, after)).toBe(false);
    expect(NEEDS['hours-shown']?.(page, page)).toBe(false);
  });

  it('are measured closely: the written book against itself, on other draws, differs by little', () => {
    const others = stage()
      .filter(({ panel }) => panel.needs.length > 0)
      .flatMap(({ panel, from }) =>
        Array.from({ length: 64 }, (_, i): Trial => {
          const seed = String(65 + i);
          return {
            panel,
            seed,
            ideas: choose(from, undefined, 8, { seed, learnt: NOTHING_LEARNT }),
          };
        }),
      );
    const [a, b] = [written.needs, needsMet(others, NOTHING_LEARNT)];
    expect(Math.abs(a - b) / a).toBeLessThan(0.05);
  });

  it('are what makes a version fail when it sees to fewer than nine tenths of the written book’s', () => {
    // Blank the draws of the first `k` trials, as a version that gave no idea there would.
    const blanked = (k: number): Trial[] =>
      visits.map((one, i) => (i < k ? { ...one, ideas: [] } : one));
    const reach = (k: number) => needsMet(blanked(k), NOTHING_LEARNT, carried) / written.needs;
    // The least number of trials blanked for it to fall below the floor.
    let [low, high] = [0, visits.length];
    while (high - low > 1) {
      const middle = Math.floor((low + high) / 2);
      if (reach(middle) < ENOUGH.needs) high = middle;
      else low = middle;
    }
    expect(reach(low)).toBeGreaterThanOrEqual(ENOUGH.needs);
    expect(reach(high)).toBeLessThan(ENOUGH.needs);
    const says = (k: number) => exam(NOTHING_LEARNT, trials, blanked(k)).join(' ');
    expect(says(low)).not.toMatch(/fewer needs/);
    expect(says(high)).toMatch(/fewer needs/);
  });
});

describe('the exam’s floor and its limit', () => {
  const now = (change: Partial<typeof written>) => ({ ...written, ...change });
  const less = (reach: typeof written) => reachesLess(reach, written).join(' ');

  it('lets a version reach nine tenths of the written book’s needs, and no fewer', () => {
    expect(ENOUGH.needs).toBe(0.9);
    const floor = ENOUGH.needs * written.needs;
    expect(less(now({ needs: Math.ceil(floor) }))).not.toMatch(/needs/);
    expect(less(now({ needs: Math.ceil(floor) - 1 }))).toMatch(/fewer needs/);
  });

  it('lets a version show 95 in 100 of the written book’s different ideas, and no fewer', () => {
    expect(ENOUGH.patterns).toBe(0.95);
    const floor = ENOUGH.patterns * written.patterns;
    expect(less(now({ patterns: Math.ceil(floor) }))).not.toMatch(/different ideas/);
    expect(less(now({ patterns: Math.ceil(floor) - 1 }))).toMatch(/different ideas/);
  });

  it('lets pages end up 95 in 100 as far apart as the written book’s, and no closer', () => {
    expect(ENOUGH.apart).toBe(0.95);
    expect(less(now({ apart: written.apart * 0.951 }))).not.toMatch(/closer together/);
    expect(less(now({ apart: written.apart * 0.949 }))).toMatch(/closer together/);
  });

  it('lets one idea come up in 8 of 100, and in no more', () => {
    expect(MOST_SHARE).toBe(0.08);
    expect(tooOften(new Map([['x', 0.08]]))).toEqual([]);
    expect(tooOften(new Map([['x', 0.0801]]))).toHaveLength(1);
    // The same through the whole exam: 61 of the 768 ideas seen at once is 7.9, 62 is 8.1 in 100.
    const [first, ...others] = trials as [Trial, ...Trial[]];
    const one = first.ideas[0];
    if (!one) throw new Error('no idea');
    const base = trials
      .flatMap(({ ideas }) => ideas.slice(0, 4))
      .filter((idea) => idea.pattern === one.pattern).length;
    const given = (many: number): Trial[] => {
      let more = many - base;
      return [first, ...others].map((trial) => {
        if (more <= 0 || trial.ideas.slice(0, 4).some((idea) => idea.pattern === one.pattern))
          return trial;
        more -= 1;
        return { ...trial, ideas: [one, ...trial.ideas.slice(1)] };
      });
    };
    expect(base).toBeLessThan(61);
    expect(exam(NOTHING_LEARNT, given(61), visits).join(' ')).not.toMatch(/more than 8 of 100/);
    expect(exam(NOTHING_LEARNT, given(62), visits).join(' ')).toMatch(/more than 8 of 100/);
  });
});

describe('the exam’s eye for a part left empty', () => {
  it('fails a version when an idea of it leaves a part of the page without a thing and without a title', () => {
    // The page after the idea has one such part more than the page the exam knows: as if the idea had left it.
    const [first, ...others] = trials as [Trial, ...Trial[]];
    const left = { id: 'b_left0001', room: '', way: 'one' as const };
    const page = { ...first.panel.page, bands: [...first.panel.page.bands, left] };
    const spoilt: Trial[] = [{ ...first, panel: { ...first.panel, page } }, ...others];
    expect(exam(NOTHING_LEARNT, trials, visits)).toEqual([]);
    expect(exam(NOTHING_LEARNT, spoilt, visits).join(' ')).toMatch(
      /leaves a part of the page empty/,
    );
    // A part with a title is somebody's, empty or not.
    const named = { ...left, title: 'Soon' };
    const kept = { ...first.panel.page, bands: [...first.panel.page.bands, named] };
    const fine: Trial[] = [{ ...first, panel: { ...first.panel, page: kept } }, ...others];
    expect(exam(NOTHING_LEARNT, fine, visits).join(' ')).not.toMatch(/empty/);
  });

  const emptyIn = (page: PageLike): number =>
    page.bands.filter((band) => !band.title && !page.things.some((one) => one.band === band.id))
      .length;

  it('is on every idea of the written book and of a version that has every kind of way', () => {
    const kinds = ['words', 'picture', 'link', 'map', 'player', 'object', 'paper'] as const;
    const ways: LearntWay[] = [];
    for (const a of kinds) {
      for (const b of [...kinds, 'plain', 'dated'] as const)
        if (a !== b) ways.push(['beside', a, b, 0, []]);
      for (const b of ['one', 'side', 'grid', 'full', 'strip', 'list'] as const)
        ways.push(['band', a, b, 0, []]);
      for (const list of ['dated', 'priced', 'plain'] as const) ways.push(['pour', list, a, 0, []]);
      ways.push(['first', a, '', 0, []]);
    }
    const learnt = { ...NOTHING_LEARNT, ways };
    const places = [
      ...PANEL.map(({ page, today }) => ({ page, today })),
      ...Object.values(ODD).map((make) => ({ page: make(), today: '2027-01-02' })),
    ];
    let all = 0;
    for (const { page, today } of places) {
      const from = { shelf: SHELF, today, learnt };
      for (const { idea, ops } of ideasOn(open(page, from), from)) {
        const after = applyOps(full(page), ops as never).page as unknown as PageLike;
        expect(emptyIn(after), `${idea.pattern}: ${idea.says}`).toBeLessThanOrEqual(emptyIn(page));
        all += 1;
      }
    }
    expect(all).toBeGreaterThan(1500);
    expect(PATTERNS.length).toBeGreaterThan(250);
  });
});

describe('the invented pages', () => {
  it('are every one of them a page the page package takes', () => {
    for (const { id, page } of PANEL)
      expect(pageSchema.safeParse(full(page)).success, id).toBe(true);
    for (const [id, make] of Object.entries(ODD))
      expect(pageSchema.safeParse(full(make())).success, id).toBe(true);
  });
});
