import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { apply } from './fixtures/apply.ts';
import { PAGES } from './fixtures/pages.ts';
import { brief, concepts, order, sort, suggest, take } from './index.ts';
import { PATTERNS } from './knowledge/patterns.ts';
import { fits } from './pick.ts';
import * as words from './words.ts';

/**
 * The charter, line by line: every numbered line of CHARTER.md has a test whose name starts with its
 * number. The first test keeps it so. A line whose part of the brain isn't built yet stands in
 * `NOT_YET`, which only ever gets shorter; a line proved in the database or on the site is named in
 * `ELSEWHERE` with the file that proves it.
 */
const NOT_YET: readonly string[] = [
  '1.3',
  ...['2.1', '2.2', '2.3', '2.4', '2.5', '2.6', '2.7'],
  ...['3.4', '3.5'],
  ...['4.1', '4.2', '4.3', '4.4', '4.5', '4.6'],
  ...['5.1', '5.2', '5.3', '5.4', '5.5', '5.6'],
  ...['6.1', '6.2', '6.3', '6.4'],
  ...['7.1', '7.2', '7.3'],
];
const ELSEWHERE: Readonly<Record<string, string>> = {};

const here = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');

const sources = readdirSync(new URL('.', import.meta.url), { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('.ts') && !file.endsWith('.test.ts'))
  .map((file) => ({ file, text: here(`./${file}`) }));

/** Every sentence of ours a person can read, before the page's own words go into it. */
const LINES = PATTERNS.flatMap(({ id, says, why, done, asks }) =>
  [says, why, done, asks?.ask ?? '', asks?.tells ?? ''].map((line) => ({ id, line })),
);

describe('the charter', () => {
  it('every line has its test, and nothing else claims one', () => {
    const lines = [...here('../CHARTER.md').matchAll(/^(\d\.\d) /gm)].map((found) => found[1]);
    const tested = [...here('./charter.test.ts').matchAll(/^ {2}it\('(\d\.\d) /gm)].map(
      (found) => found[1],
    );
    expect(new Set(lines).size).toBe(lines.length);
    expect(lines.length).toBeGreaterThan(30);
    expect([...tested, ...NOT_YET, ...Object.keys(ELSEWHERE)].sort()).toEqual([...lines].sort());
  });

  it('1.1 shows a possibility, never the best one', () => {
    for (const { id, line } of LINES) {
      expect(line, id).not.toMatch(/\b(best|perfect|ideal|top|should|must|better|beautiful)\b/i);
    }
  });

  it('1.2 changes no page by itself, and everything it does can be taken back', () => {
    const frozen = <T>(what: T): T => {
      if (what && typeof what === 'object') Object.values(Object.freeze(what)).forEach(frozen);
      return what;
    };
    for (const make of Object.values(PAGES)) {
      const page = frozen(make());
      const ideas = ['a', 'b', 'c'].flatMap((seed) => suggest(page, undefined, 4, { seed }));
      brief(page);
      fits(page);
      for (const thing of page.things) concepts(thing.id, page);
      for (const idea of ideas) {
        const taken = take(idea, page, idea.asks ? 'Three words here' : undefined);
        // Only the five ordinary steps, which the builder knows how to take back.
        for (const op of taken?.ops ?? [])
          expect(['set', 'cut', 'add', 'drop', 'move']).toContain(op.do);
        if (taken && !idea.asks) apply(page, taken.ops);
      }
    }
  });

  it('1.4 is plain code: it depends on nothing and reaches for nothing', () => {
    const { dependencies } = JSON.parse(here('../package.json'));
    expect(dependencies).toBeUndefined();
    for (const { file, text } of sources) {
      expect(text, file).not.toMatch(/\b(fetch|XMLHttpRequest|WebSocket|eval|import)\(/);
      expect(text, file).not.toMatch(/\bprocess\.|\bDate\.now|\bnew Date\(\)|Math\.random/);
      for (const [, from] of text.matchAll(/from '([^']+)'/g))
        expect(from, file).toMatch(/^\.\.?\//);
    }
  });

  it('3.1 has no mark for a page, a thing or a taste', () => {
    const page = PAGES.bakery();
    const answers = [
      suggest(page),
      fits(page),
      brief(page),
      page.things.map((thing) => concepts(thing.id, page)),
      order([], page),
      sort(page.things[0] as never),
    ];
    const names = (what: unknown): string[] =>
      what && typeof what === 'object'
        ? Object.entries(what).flatMap(([name, value]) => [name, ...names(value)])
        : [];
    for (const name of names(answers)) {
      expect(name).not.toMatch(/score|rank|rating|quality|beaut|best|top|popular|votes?$/i);
    }
  });

  it('3.2 judges two things only: what fits, and what is broken', () => {
    for (const make of Object.values(PAGES)) {
      const judged = fits(make(), { job: ['my shelf'], goes: ['food and drink'] } as never);
      expect(Object.keys(judged).sort()).toEqual(['broken', 'fits', 'missing']);
      for (const one of judged.broken)
        expect(['empty', 'unreadable', 'cut', 'lost']).toContain(one.code);
    }
  });

  it('3.3 gives a reason that stands on the page, never that others do it', () => {
    for (const { id, line } of LINES) {
      expect(line, id).not.toMatch(
        /popular|trending|everybody|everyone|most (people|pages)|people like you|other people|others (do|like|have)|loved by/i,
      );
    }
    for (const pattern of PATTERNS) expect(pattern.why.length, pattern.id).toBeGreaterThan(20);
  });

  it('7.4 thinks in fixed words: a new word, verb or list is a change to this file', () => {
    expect(words.VERBS).toEqual([
      'beside',
      'on',
      'under',
      'pour',
      'lift',
      'swap',
      'light',
      'letter',
      'first',
      'less',
      'band',
    ]);
    const lists = Object.entries(words.LISTS).map(([name, list]) => `${name} ${list.length}`);
    expect(lists).toMatchInlineSnapshot(`
      [
        "job 14",
        "kind 19",
        "mood 16",
        "goes 28",
        "made 33",
        "era 11",
        "colour 13",
        "doing 3",
      ]
    `);
  });
});
