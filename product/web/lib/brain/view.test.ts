import { describe, expect, it } from 'vitest';
import { type LearntWay, PATTERNS } from './package.ts';
import { idOf, live, NOW, report, told, WAYS } from './testing.ts';
import { KNOWS_NOTHING, viewOf } from './view.ts';
import { allWays, sentenceOf, sentenceWithId } from './ways.ts';

/** What the console page says, for everything the database can tell it. */

const NONE = live({ version: null, knowledge: null });
const view = (more: Parameters<typeof told>[0] = {}, what = live()) =>
  viewOf(told(more), what, NOW);

describe('where it stands', () => {
  it('3.4 says that it knows nothing yet, until the first learnt way is live', () => {
    const empty = told({ versions: [], begun_at: null, arrivals: [], refusals: [] });
    expect(viewOf(empty, NONE, NOW).standing).toBe(`Learning is on. It says: “${KNOWS_NOTHING}”`);
    // A version that only weighs what we wrote has found nothing from people either.
    const weighed = live({ knowledge: { ways: [], dose: { 'line-opens': 1.1 }, reach: 1 } });
    expect(view({}, weighed).standing).toBe(
      `Learning is on, and version 4 is live since 28 Dec 2026, 9:00 am IST. It says: “${KNOWS_NOTHING}”`,
    );
    expect(view().standing).not.toContain(KNOWS_NOTHING);
  });

  it('names the live version and since when', () => {
    expect(view().standing).toBe(
      'Learning is on, and version 4 is live since 28 Dec 2026, 9:00 am IST.',
    );
  });

  it('says that it is off, and that our own ideas carry on', () => {
    expect(view({ on: false }, NONE).standing).toBe(
      'Learning is switched off. Nothing comes in, nothing is learnt, and our written ideas carry on.',
    );
  });

  it('says why the last run failed, and what stays', () => {
    const failed = { ...told().versions[1], version: 5 } as ReturnType<typeof told>['versions'][0];
    expect(view({ versions: [failed, ...told().versions] }).standing).toMatch(
      /The last run, on 27 Dec 2026, 9:00 am IST, failed its exam, so version 4 stays\. Why: Two ideas of the same kind followed each other\.$/,
    );
    expect(view({ versions: [failed] }, NONE).standing).toContain(
      'so our written ideas carry on alone',
    );
  });

  it('says that you went back, and what goes on', () => {
    expect(view({ held: 2 }, live({ version: 2 })).standing).toBe(
      'Learning is on. You went back to version 2, and it is live. Newer versions wait until you press “Go on learning”.',
    );
  });

  it('tells a run under way from one that died', () => {
    const running = (begun_at: string) => view({ running: true, begun_at }).standing;
    expect(running('2026-12-28T11:59:00Z')).toMatch(/It is learning right now\.$/);
    expect(running('2026-12-28T11:50:00Z')).toMatch(
      /The run that began on 28 Dec 2026, 5:20 pm IST never finished\. It is tried again after a day, or when you press “Learn now”\.$/,
    );
  });
});

describe('the ways it found', () => {
  it('are sentences a person would read, each with what it stands on', () => {
    expect(view().ways.map(({ says, why }) => `${says} ${why}`)).toEqual([
      'Put a map next to a list with days. Nothing else is in the same part of the page as a list with days.',
      'Let a picture fill the whole screen. That part of the page is laid out in another way now.',
      'Show a list with days on a clock: a piece from the shelf. The lines of that list have days on them.',
    ]);
    expect(view().ways[0]?.standsOn).toBe(
      'At least 25 people found this by themselves, in 4 parts of life and on 12 different days.',
    );
  });

  it('3.5 hides whatever fewer than five people stand behind, and never gives an exact number', () => {
    const ways = [
      { id: idOf(0), ones: 4, lives: 3, days: 4, dose: 1 },
      { id: idOf(1), ones: 13, lives: 3, days: 5, dose: 1 },
    ];
    const [last, ...older] = told().versions;
    const few = { ...last, report: report({ ways, ones: 13, records: 17 }) } as typeof last;
    const got = view({ versions: [few, ...older] as never });
    expect(got.ways.map(({ id }) => id)).toEqual([idOf(1)]);
    expect(got.ways[0]?.standsOn).toMatch(/^At least 10 people /);
    expect(got.hidden).toBe(2);
    expect(got.versions[0]?.read).toBe(
      'It read at least 15 pages and remixes by at least 10 people.',
    );
    const none = { ...few, report: report({ ways: [], ones: 4, records: 9 }) } as typeof last;
    expect(view({ versions: [none] as never }).versions[0]?.read).toBe(
      'Fewer than five people stand behind it.',
    );
  });

  it('7.1 stand below once they are struck, still as sentences, though no version has them any more', () => {
    const at = '2026-12-28T10:00:00+00:00';
    const struck = [
      { way: idOf(1), at },
      { way: 'nobody-knows-it', at },
    ];
    const now = live({ struck: [idOf(1)] });
    expect(view({ struck }, now).ways.map(({ id }) => id)).toEqual([idOf(0), idOf(2)]);
    expect(view({ struck }, { ...now, knowledge: null, version: null }).struck).toEqual([
      {
        id: idOf(1),
        says: 'Let a picture fill the whole screen.',
        since: '28 Dec 2026',
      },
      {
        id: 'nobody-knows-it',
        says: 'A way we no longer have words for (nobody-knows-it).',
        since: '28 Dec 2026',
      },
    ]);
  });

  it('have a sentence even when no idea ever comes from them', () => {
    const silent: LearntWay[] = [
      ['swap', 'list', 'map', 0, []],
      ['band', 'picture', 'free', 0, []],
    ];
    const got = view({}, live({ knowledge: { ways: silent, dose: {}, reach: 1 } }));
    expect(got.hidden).toBe(2);
    expect(silent.map((way) => sentenceOf(way).says)).toEqual([
      'Turn a list into a map.',
      'Show a picture placed freely.',
    ]);
    expect(silent.map((way) => sentenceOf(way).why)).toEqual([
      'It never is an idea by itself. It brings a map up earlier among the other forms a thing could take.',
      'It is known, but no idea comes from it.',
    ]);
    for (const way of silent) expect(sentenceWithId(sentenceOf(way).id)).toEqual(sentenceOf(way));
  });

  it('every way there could be has a sentence of words, with nothing left to fill in', () => {
    let many = 0;
    for (const way of allWays()) {
      many += 1;
      const { says, why } = sentenceOf(way);
      for (const line of [says, why]) {
        expect(line, way.join(' ')).toMatch(/^[A-Z“][^{}]*[.!?]$/);
        expect(line, way.join(' ')).not.toMatch(/undefined|NaN|\bnull\b|\[object| {2}/);
      }
    }
    expect(many).toBeGreaterThan(1500);
  });

  it('are found again from their ID alone, learnt or written', () => {
    for (const [at, way] of WAYS.entries()) {
      expect(sentenceWithId(idOf(at)), way.join(' ')).not.toBeNull();
    }
    for (const { id } of PATTERNS) expect(sentenceWithId(id)?.says, id).not.toMatch(/[{}]/);
  });
});

describe('the rest of the page', () => {
  it('gives the distances out of a hundred, and says how far it reaches', () => {
    expect(view().apart[0]).toEqual({ number: 4, day: '28 Dec 2026', far: [44, 43, 41, 41] });
    expect(view().reach).toContain('one comes from another part of life');
    const further = live({ knowledge: { ways: WAYS, dose: {}, reach: 2 } });
    expect(view({}, further).reach).toContain('two come from another part of life');
  });

  it('says what came in and what was refused, day by day, in words', () => {
    expect(view().days).toEqual([
      {
        day: '28 Dec 2026',
        came: ['at least 10 pages', 'a few remixes'],
        refused: [
          'a few times, because fewer than three things on the page were made or changed by hand',
        ],
      },
      {
        day: '27 Dec 2026',
        came: [],
        refused: ['at least 5 times, because the page was made in under two minutes'],
      },
      { day: '26 Dec 2026', came: ['a few pages'], refused: [] },
    ]);
  });

  it('5.6 offers to go back to a version that passed, never to one that failed or lost somebody', () => {
    const versions = view().versions;
    expect(versions.map(({ number, isOpen }) => [number, isOpen])).toEqual([
      [4, false],
      [3, false],
      [2, true],
      [1, false],
    ]);
    expect(versions.map(({ says }) => says)).toEqual([
      'It passed its exam. It is live now.',
      'It failed its exam. Why: Two ideas of the same kind followed each other.',
      'It passed its exam.',
      'It passed its exam, but somebody it read has left since, so it can’t come back.',
    ]);
  });

  it('has no gap, no code word and no word for a favourite in any line', () => {
    const all = [
      view(),
      view({ on: false }, NONE),
      view({ held: 2, running: true }, live({ version: 2 })),
      viewOf(told({ versions: [], arrivals: [], refusals: [] }), NONE, NOW),
    ];
    const lines = JSON.stringify(all.map(({ struck: _, ...one }) => one));
    expect(lines).not.toMatch(/undefined|NaN|\[object|\bnull\b(?!,)|[{]\w+[}]/);
    expect(lines).not.toMatch(/\b(popular|trending|best|top|score|rank|JSON|digest|knowledge)\b/i);
  });
});
