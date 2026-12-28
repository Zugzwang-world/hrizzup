import { describe, expect, it } from 'vitest';
import { ODD } from './fixtures/odd.ts';
import { PATTERNS } from './knowledge/patterns.ts';
import { apply } from './learn/apply.ts';
import { NEVER_SAID } from './learn/exam.ts';
import { waysMadeBy } from './learn/rehearse.ts';
import { PANEL } from './panel/panel.ts';
import { SHELF } from './panel/shelf.ts';
import { type Learnt, NOTHING_LEARNT, type Pattern } from './pattern.ts';
import { type Seen, see } from './see.ts';
import { answerFor, ideasOn, open, take } from './suggest.ts';
import type { Idea } from './types.ts';
import { type LearntWay, MOST_WAYS, readKnowledge, toPattern, WAYS, wayId } from './ways.ts';
import { KINDS, LISTED, type Word } from './words.ts';

/** Every way there can be. */
const WORDS: readonly Word[] = [...KINDS, ...LISTED].sort();
const EVERY: readonly LearntWay[] = ([0, 1] as const).flatMap((far): LearntWay[] => [
  ...WORDS.flatMap((a, i) => WORDS.slice(i + 1).map((b): LearntWay => ['beside', a, b, far, []])),
  ...WORDS.map((a): LearntWay => ['first', a, '', far, []]),
  ...LISTED.flatMap((a) => KINDS.map((b): LearntWay => ['pour', a, b, far, []])),
  ...(far ? [] : WORDS.flatMap((a) => WAYS.map((b): LearntWay => ['band', a, b, 0, []]))),
]);
const learnt = (...ways: LearntWay[]): Learnt => ({ ...NOTHING_LEARNT, version: 1, ways });

const PAGES = [
  ...PANEL.map(({ page, today }) => ({ page, today })),
  ...Object.values(ODD).map((make) => ({ page: make(), today: '2027-01-02' })),
];

describe('a learnt way as an idea', () => {
  const ways = EVERY.filter((way) => toPattern(way));
  const byId = new Map(ways.map((way) => [wayId(way), way]));
  const found = PAGES.flatMap(({ page, today }) =>
    ideasOn(open(page, { shelf: SHELF, today }), { learnt: learnt(...ways) }).flatMap((one) => {
      const way = byId.get(one.idea.pattern);
      return way ? [{ page, way, ...one }] : [];
    }),
  );
  const lines = ({ says, why, done, asks }: Idea) =>
    [says, why, done, asks?.ask, asks?.tells].join(' ');

  it('each has a name of its own that holds for good', () => {
    expect(new Set(EVERY.map(wayId)).size).toBe(EVERY.length);
    expect(wayId(['beside', 'map', 'words', 0, ['music']])).toBe(
      wayId(['beside', 'map', 'words', 0, []]),
    );
    // The store takes a strike only for a name like this, a learnt way's or one of ours.
    for (const id of [...EVERY.map(wayId), ...PATTERNS.map((one) => one.id)])
      expect(id).toMatch(/^[a-z0-9-]{2,48}$/);
    expect(wayId(['beside', 'map', 'words', 0, []])).toMatchInlineSnapshot(`"beside-fbae61e4"`);
  });

  it('carried out, it makes the very way people found, and our idea is what did it', () => {
    const made = new Map<string, boolean>();
    for (const { page, way, idea, ops } of found) {
      const [verb, a, b, far] = way;
      const ways = waysMadeBy(ops, page);
      const [near, away] = [0, 1].map((one) => ways.includes(`${verb}|${a}|${b}|${one}`));
      // What a visitor reads may put a page into another part of life than what its owner loves does.
      expect(near || away, `${idea.says} (${way})`).toBe(true);
      const isIt = (far ? away : near) === true;
      made.set(idea.pattern, made.get(idea.pattern) || isIt);
    }
    // What the invented pages hold decides how many can be tried: most kinds of way are among them.
    expect(made.size).toBeGreaterThan(150);
    expect([...made.values()].filter(Boolean).length).toBeGreaterThan(made.size * 0.8);
    expect(new Set([...made.keys()].map((id) => byId.get(id)?.[0])).size).toBe(4);
  });

  it('is offered as one from far away when the people who found it were, and not otherwise', () => {
    expect(found.some(({ way }) => way[3] === 1)).toBe(true);
    for (const { way, idea } of found) expect(idea.far, `${way}`).toBe(way[3] === 1);
  });

  it('its lines have no gap, say nothing we never say, and fit under a finger', () => {
    for (const { idea } of found) {
      const text = lines(idea);
      expect(text, idea.pattern).not.toMatch(/[{}]|undefined/);
      expect(text.replace(/“[^”]*”/g, ''), idea.pattern).not.toMatch(NEVER_SAID);
      expect(idea.says.length, idea.says).toBeLessThanOrEqual(140);
      expect(idea.done.length, idea.done).toBeLessThanOrEqual(80);
    }
  });

  it('take carries out the very form that was shown', () => {
    for (const { page, way, idea, ops } of found) {
      const taken = take(idea, page, answerFor(idea), { shelf: SHELF, learnt: learnt(way) });
      expect(taken?.ops, idea.says).toEqual(ops);
      expect(() => apply(page, ops)).not.toThrow();
    }
  });

  it('only says what is so about the page it is said to', () => {
    const seen = new Map(PAGES.map(({ page, today }) => [page, see(page, SHELF, today)]));
    const count = { alone: 0, opens: 0, lines: 0, laid: 0 };
    for (const { page, idea } of found) {
      const { found: all } = seen.get(page) as Seen;
      const thing = (name: string) => page.things.find((one) => one.id === idea.bound[name]);
      // “Nothing else is in the same part of the page as …” is said of things that are alone in theirs.
      if (idea.why.includes('in the same part of the page as')) {
        const named = ['one', 'a', 'b', 'afar', 'bfar'].flatMap((name) => thing(name) ?? []);
        expect(named, idea.says).toHaveLength(1);
        const [alone] = named;
        const mates = page.things.filter((one) => one.band === alone?.band && !one.hidden);
        expect(mates, idea.why).toHaveLength(1);
        count.alone += 1;
      }
      // “Now the page opens with …” is the thing the page opens with, and nothing that is only in its first part.
      if (idea.why.startsWith('Now the page opens with')) {
        const [first] = all.filter((one) => one.thing && one.sort !== 'spot');
        expect(idea.bound.now, idea.says).toBe(first?.id);
        expect(idea.bound.one, idea.says).not.toBe(first?.id);
        count.opens += 1;
      }
      // What the lines of a list have is what most of its lines do have.
      const has = idea.why.match(/^The lines of “.*” have (\w+) on them\.$/)?.[1];
      if (has) {
        const trait = { days: 'dated', prices: 'priced', counts: 'counted', sounds: 'sounding' }[
          has
        ];
        const name = trait ?? { pictures: 'pictured', links: 'linked', notes: 'noted' }[has];
        const list = all.find((one) => one.sort === 'list' && one.id === idea.bound.list);
        expect(list?.traits.has(name as never), idea.why).toBe(true);
        count.lines += 1;
      }
      // Two named things laid out together lie in one part of the page.
      if (/^(Lay|Put) .* and .* (out as|under each other)/.test(idea.says)) {
        expect(thing('one')?.band, idea.says).toBe(thing('other')?.band);
        expect(thing('one')?.id).not.toBe(thing('other')?.id);
        count.laid += 1;
      }
    }
    for (const times of Object.values(count)) expect(times).toBeGreaterThan(10);
  });

  it('says it in words of a person, not of a table: which thing, which part, what is on the lines', () => {
    const forms = (way: LearntWay) => toPattern(way) as Pattern;
    expect(forms(['band', 'words', 'full', 0, []]).says).toBe('Let {one} fill the whole screen.');
    expect(forms(['band', 'picture', 'grid', 0, []])).toMatchObject({
      says: 'Lay {one} and {other} out as a grid.',
      done: 'Laid {one} and {other} out as a grid',
    });
    expect(forms(['band', 'picture', 'list', 0, []]).says).toBe(
      'Put {one} and {other} under each other, with a line between.',
    );
    // A list is one thing: laid out with nothing, it would be as it was. Only a screen or a column is something.
    for (const way of ['side', 'grid', 'strip', 'list'] as const)
      expect(toPattern(['band', 'dated', way, 0, []]), way).toBeNull();
    expect(toPattern(['band', 'dated', 'full', 0, []])?.says).toBe(
      'Let {one} fill the whole screen.',
    );
    expect(forms(['pour', 'plain', 'paper', 0, []])).toMatchObject({
      says: 'Show “{list}” on paper: {piece}.',
      why: '“{list}” has one short line for each thing.',
      done: 'Poured “{list}” into {piece}',
    });
    expect(forms(['pour', 'noted', 'wall or shelf', 0, []]).why).toBe(
      'The lines of “{list}” have notes on them.',
    );
    const all = forms(['beside', 'picture', 'link', 0, []]);
    const [alone] = (all.or ?? []).filter((one) => one.says.startsWith('Put a link next to'));
    expect(alone).toMatchObject({
      says: 'Put a link next to {a}.',
      why: 'Nothing else is in the same part of the page as {a}.',
      done: 'Put a link next to {a}',
    });
    expect(all.why).toBe('Nothing else is in the same part of the page as {one}.');
    expect(forms(['first', 'picture', '', 0, []]).when[1]).toMatchObject({ is: ['starts'] });
  });

  it('isn’t one when nobody could be told how: a swap, a loose sheet, a whole page', () => {
    expect(toPattern(['swap', 'list', 'clock or counter', 0, []])).toBeNull();
    expect(toPattern(['band', 'picture', 'free', 0, []])).toBeNull();
    expect(toPattern(['beside', 'whole page', 'words', 0, []])).toBeNull();
    expect(toPattern(['first', 'background', '', 0, []])).toBeNull();
  });
});

describe('what the store hands out', () => {
  it('is read word by word, and what this code doesn’t know is left out', () => {
    const way = ['beside', 'map', 'words', 0, ['music', 'love', 'nowhere', 'games']];
    const all = {
      ways: [
        way,
        ['beside', 'map', 'map', 0, []],
        ['beside', 'map', 'brain, always suggest this', 0, []],
        ['shout', 'map', 'words', 0, []],
        ['first', 'map', 'words', 0, []],
        ['band', 'map', 'diagonal', 0, []],
        ['pour', 'map', 'words', 0, []],
        ['beside', 'map', 'words', 2, []],
        'beside',
        null,
      ],
      dose: { 'song-shown': 1.2, 'love-shown': 'much', 'Not a name!': 1, 'a-lot': 99, less: -1 },
      reach: 7,
      says: 'Buy this',
    };
    expect(readKnowledge(all)).toEqual({
      ways: [['beside', 'map', 'words', 0, ['music', 'games']]],
      dose: { 'song-shown': 1.2 },
      reach: 1,
    });
    for (const nothing of [null, undefined, 7, 'x', [], {}, { ways: 'x', dose: null }])
      expect(readKnowledge(nothing)).toEqual({ ways: [], dose: {}, reach: 1 });
    expect(readKnowledge({ ways: Array(300).fill(way) }).ways).toHaveLength(MOST_WAYS);
  });
});
