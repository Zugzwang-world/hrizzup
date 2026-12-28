import { readdirSync, readFileSync } from 'node:fs';
import * as pages from '@hrizzup/page';
import { shelf } from '@hrizzup/shelf/all';
import { describe, expect, it } from 'vitest';
import { AI, type Carry, Diary, HAND, IDEA } from './fixtures/diary.ts';
import { PAGES } from './fixtures/pages.ts';
import { type Habit, LIVES, pageWith, people, reads } from './fixtures/people.ts';
import { privatePage, privateSteps } from './fixtures/private.ts';
import { brief, concepts, order, sort, suggest, take, tasteOf } from './index.ts';
import { PATTERNS } from './knowledge/patterns.ts';
import { apply } from './learn/apply.ts';
import { type Digest, digest } from './learn/digest.ts';
import { exam } from './learn/exam.ts';
import {
  DIGEST_KEYS,
  DIGEST_WORDS,
  type Knowledge,
  learn,
  type Read,
  readKnowledge,
} from './learn/index.ts';
import { weightOf } from './learn/learn.ts';
import { newestOf, onesOf, reachOf, read, unlikeOthers } from './learn/people.ts';
import {
  brake,
  rehearse,
  rehearseNeedy,
  sharesIn,
  stage,
  type Trial,
  waysOfBook,
} from './learn/rehearse.ts';
import { waysIn } from './learn/ways.ts';
import type { Json, Op, PageLike } from './page.ts';
import { Maker, PANEL } from './panel/panel.ts';
import { SHELF } from './panel/shelf.ts';
import { type Learnt, NOTHING_LEARNT, whatItKnows } from './pattern.ts';
import { fits } from './pick.ts';
import { ideasFor, ideasOn, open } from './suggest.ts';
import type { Idea } from './types.ts';
import { type LearntWay, WAYS, wayId } from './ways.ts';
import * as words from './words.ts';

/**
 * The charter, line by line: every numbered line of CHARTER.md has a test whose name starts with its
 * number. The first test keeps it so. A line whose part of the brain isn't built yet stands in
 * `NOT_YET`, which only ever gets shorter; a line proved in the database or on the site is named in
 * `ELSEWHERE` with the file that proves it.
 *
 * Some lines hold in several places. What this package can promise by itself is proved here; the store
 * and the site prove their part of 1.4, 2.2, 3.5, 4.1, 4.4, 4.5, 5.4, 5.5, 7.1, 7.2 and 7.3 in tests of
 * their own (docs/brain/design.md, section 8).
 */
const NOT_YET: readonly string[] = [];
const STORE = 'infra/supabase/tests/brain.test.sql';
const ELSEWHERE: Readonly<Record<string, string>> = {
  '2.4': STORE,
  '2.5': 'product/web/lib/brain/gate.test.ts',
  '2.6': STORE,
  '4.3': STORE,
  '5.6': STORE,
};

const here = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');

const sources = readdirSync(new URL('.', import.meta.url), { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('.ts') && !file.endsWith('.test.ts'))
  .map((file) => ({ file, text: here(`./${file}`) }));

/** Every sentence of ours a person can read, before the page's own words go into it. */
const LINES = PATTERNS.flatMap(({ id, says, why, done, asks }) =>
  [says, why, done, asks?.ask ?? '', asks?.tells ?? ''].map((line) => ({ id, line })),
);

/** Everything of a page, as the builder keeps it, and as its main link shows it to anybody. */
const carry = pages.apply as unknown as Carry;
const full = (page: PageLike) => ({ v: 2, open: true, ...page }) as unknown as pages.Page;
const asShown = (page: PageLike, hide: string[] = []): PageLike =>
  pages.shown(full(page), { show: [], hide, news: 'show' }, shelf) as unknown as PageLike;
const told = ({ page, steps }: Diary<PageLike>, mine = 0): Digest =>
  digest(asShown(page), { whole: page, off: [], steps, mine, shelf: SHELF });

/** A way nobody at Hrizzup wrote down, and somebody who does it. */
const MAP: Habit['way'] = ['beside', 'map', 'words'];
const MAP_ID = wayId([...MAP, 0, []] as unknown as LearntWay);
const maps = (many: number, lives = 3): Read[] =>
  reads(Array.from({ length: many }, (_, i) => pageWith(MAP, 'hand', LIVES[i % lives])));
const knows = ({ knowledge }: { knowledge: Knowledge }): string[] => knowledge.ways.map(wayId);
const asLearnt = (knowledge: Knowledge, struck: readonly string[] = []): Learnt => ({
  ...{ version: 1, struck },
  ...knowledge,
});

/** One of ours that makes one way only: two pictures, then and now, side by side. */
const OURS = 'then-and-now';
const SIDE: Habit['way'] = ['band', 'picture', 'side'];
const doseOf = (records: readonly Read[], id = OURS) => learn(records, []).knowledge.dose[id] ?? 1;

// Learning takes about half a second each time, and some lines need it often.
describe('the charter', { timeout: 60_000 }, () => {
  it('every line has its test, and nothing else claims one', () => {
    const lines = [...here('../CHARTER.md').matchAll(/^(\d\.\d) /gm)].map((found) => found[1]);
    const tested = [...here('./charter.test.ts').matchAll(/^ {2}it\('(\d\.\d) /gm)].map(
      (found) => found[1],
    );
    expect(new Set(lines).size).toBe(lines.length);
    expect(lines.length).toBeGreaterThan(30);
    expect([...tested, ...NOT_YET, ...Object.keys(ELSEWHERE)].sort()).toEqual([...lines].sort());
    for (const [line, file] of Object.entries(ELSEWHERE)) {
      expect(here(`../../../../${file}`), `${line} in ${file}`).toContain(`'${line} `);
    }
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
    // The builder itself carries every one of them out, and takes it back to the letter.
    for (const { panel, from } of stage()) {
      const page = pages.clean(full(panel.page));
      for (const { idea, ops } of ideasOn(from)) {
        const after = pages.apply(page, ops as pages.Op[]);
        expect(after.left, idea.id).toEqual([]);
        expect(JSON.stringify(pages.apply(after.page, after.back).page), idea.id).toBe(
          JSON.stringify(page),
        );
      }
    }
  });

  it('1.3 widens: half of its ideas ask for what only this person has', () => {
    const { knowledge } = learn(people(600, 'widens', { habits: HABITS }), []);
    expect(knowledge.ways.length).toBeGreaterThan(2);
    for (const learnt of [
      NOTHING_LEARNT,
      { ...NOTHING_LEARNT, reach: 2 } as const,
      asLearnt(knowledge),
    ]) {
      const trials = rehearse(learnt);
      const all = trials.flatMap(({ ideas }) => ideas);
      expect(all.filter((idea) => idea.asks).length * 2).toBeGreaterThanOrEqual(all.length);
      for (const { panel, seed, ideas } of trials) {
        const asks = ideas.filter((idea) => idea.asks).length;
        expect(asks, `${panel.id} ${seed}`).toBeGreaterThanOrEqual(2);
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

  it('2.1 writes down four things: what, how put together, who did it, whether it stayed', () => {
    const seen = new Set<string>();
    for (const { page } of PANEL) {
      const one = told(new Diary(page, carry));
      const { things, ...rest } = one;
      expect(Object.keys(rest).sort()).toEqual(
        // What its page is about and how it feels, how its parts lie, who opened it; and for the gate alone
        // how much of it was done by hand, in how many minutes.
        [
          ...['v', 'life', 'loud', 'full', 'dark', 'warm', 'straight', 'bands', 'opens'],
          ...['own', 'minutes'],
        ].sort(),
      );
      for (const thing of things) for (const key of Object.keys(thing)) seen.add(key);
    }
    // A thing: what it is and holds, where it lies, and who did each. What it was before is seen below.
    expect([...seen].sort()).toEqual(['band', 'far', 'in', 'is', 'list', 'next', 'pour']);
    // Whether it stayed is what stands on the page before and after its owner's next change.
    const [one] = maps(1);
    expect(Object.keys(one ?? {}).sort()).toEqual(
      ['before', 'came', 'crowd', 'digest', 'kind', 'voice'].sort(),
    );
  });

  it('2.2 writes down words of its own lists and small numbers, and nothing else', () => {
    const own = [
      ...words.KINDS,
      ...words.GOES.filter((word) => word !== 'love' && word !== 'luck and belief'),
      ...['one', 'side', 'grid', 'strip', 'list', 'full', 'free'],
      ...['dated', 'priced', 'counted', 'sounding', 'pictured', 'linked', 'noted', 'plain'],
      ...['hand', 'idea', 'other'],
    ];
    expect([...DIGEST_WORDS].sort()).toEqual([...new Set(own)].sort());
    expect([...WAYS].sort()).toEqual(['free', 'full', 'grid', 'list', 'one', 'side', 'strip']);
    // The page's twelve keys, then the nine of a thing on it.
    expect(DIGEST_KEYS.join(' ')).toBe(
      'v life loud full dark warm straight own minutes bands opens things ' +
        'is band far in next list pour was swap',
    );
    for (let i = 0; i < 20; i += 1) {
      const page = privatePage(i);
      expectPlain(told(new Diary(page, carry)));
      expectPlain(
        digest(page, { whole: page, off: [], steps: privateSteps(page), mine: 0, shelf: SHELF }),
      );
    }
    // The longest one there can be fits into the store, however it writes its commas.
    const thing = {
      ...{ is: 'machine or screen', band: 39, far: 1, in: 'other', next: 'other' },
      ...{ list: 'sounding', pour: 'other', was: 'whole page', swap: 'other' },
    };
    const longest = JSON.stringify({
      ...told(new Diary(privatePage(0) as PageLike, carry)),
      bands: Array(40).fill('strip'),
      things: Array(120).fill(thing),
    });
    expect(longest.length + longest.split(/[,:]/).length).toBeLessThan(24 * 1024);
  });

  it('2.3 never holds anybody’s words, pictures, names, addresses or links', () => {
    const filled = new Set<string>();
    for (let i = 0; i < 20; i += 1) {
      const page = privatePage(i);
      const steps = privateSteps(page);
      expect(pages.pageSchema.safeParse(page).error, String(i)).toBeUndefined();
      for (const path of pathsIn(page)) filled.add(path);
      const about = pages.shown(
        page as unknown as pages.Page,
        { show: [], hide: [], news: 'show' },
        shelf,
      );
      for (const one of [page, about as unknown as PageLike]) {
        const { things } = one;
        for (const only of [undefined, things.slice(0, 9).map((thing) => thing.id)]) {
          const how = {
            whole: page,
            off: [],
            steps,
            mine: 2,
            shelf: SHELF,
            ...(only ? { only } : {}),
          };
          const written = digest(one, how);
          // It has read them: it knows what part of life the page is about, and says no word of it.
          expect(written.life.length, String(i)).toBeGreaterThan(0);
          const has = new Set(textsOf(written));
          for (const text of textsOf([page, steps])) {
            if (!OWN_TEXTS.has(text)) expect(has.has(text), text).toBe(false);
          }
          expect(JSON.stringify(written)).not.toMatch(
            /love|luck|belief|health|politic|\d{4}|_|@|\/\//,
          );
        }
      }
    }
    // Every place of a page that can hold somebody's words held some, on at least one of them.
    for (const path of openPlaces(pages.pageSchema)) expect([...filled], path).toContain(path);
  });

  it('2.7 knows whoever a page is about from that page alone, and they can cross out every line', () => {
    for (const make of Object.values(PAGES)) {
      const page = make();
      const { told: lines } = tasteOf(page, {}, SHELF);
      const before = JSON.stringify(told(new Diary(page, carry)));
      for (const { line, from } of lines) {
        const [root, fact] = from.split('/');
        if (root === 'facts') expect(page.facts, line).toHaveProperty(fact ?? '');
        else expect(from, line).toBe('things');
        const taste = tasteOf(page, { no: [line] }, SHELF);
        expect(taste.told.map((one) => one.line)).not.toContain(line);
        for (const idea of suggest(page, taste, 4, { shelf: SHELF, seed: '1' }))
          expect([idea.says, idea.why].join(' ')).not.toContain(line);
      }
      // All of them crossed out, nothing is left of the picture.
      const none = tasteOf(page, { no: lines.map((one) => one.line) }, SHELF);
      expect(none.told.filter(({ from }) => from !== 'things')).toEqual([]);
      // What somebody told us they love is on no page, so it is in no digest either.
      const facts = { ...page.facts, loves: ['sailing', 'horses'], for: ['tattoos'] };
      expect(JSON.stringify(told(new Diary({ ...page, facts }, carry)))).toBe(before);
    }
    const page = PAGES.widower();
    const crossed = tasteOf(page, { no: ['You love chess.'] }, SHELF);
    const ideas = (taste?: typeof crossed) =>
      ideasFor(page, { shelf: SHELF, seed: '1' }).length &&
      suggest(page, taste, 40, { shelf: SHELF, seed: '1' }).map((idea) => idea.says);
    expect(ideas(crossed)).not.toEqual(ideas());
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

  it('3.4 says so when it knows nothing from people yet', () => {
    const line = 'I know what we studied, nothing from people yet.';
    expect(whatItKnows()).toBe(line);
    // Knowing how often to offer what we wrote is nothing from people yet.
    const some = learn(people(300, 'some'), []).knowledge;
    expect(Object.keys(some.dose).length).toBeGreaterThan(0);
    expect(whatItKnows(asLearnt({ ...some, ways: [] }))).toBe(line);
    expect(whatItKnows(asLearnt(learn(maps(10), []).knowledge))).toBeNull();
  });

  it('3.5 never points at anybody, not even to us', () => {
    const waysOf = (many: number) => learn(reads(Array(many).fill(pageWith(SIDE))), []).report;
    expect(waysOf(4)).toMatchObject({ records: 0, ones: 0, ways: [] });
    expect(waysOf(5).ways.map(({ id }) => id)).toContain(OURS);
    const { report } = learn(people(333, 'count', { habits: HABITS }), []);
    expect(report.ways.length).toBeGreaterThan(20);
    for (const { ones, lives, days } of report.ways) {
      expect(ones).toBeGreaterThanOrEqual(5);
      for (const count of [ones, days, lives === 3 ? 0 : lives]) expect(count % 5).toBe(0);
    }
    expect([report.records % 5, report.ones % 5]).toEqual([0, 0]);
    // Where people do it is told by the parts of life with five people or more, and by no fewer.
    const home = (inGames: number) => {
      const lives = [...Array(12).fill(0), ...Array(12).fill(1), ...Array(inGames).fill(2)];
      const all = lives.map((at) => pageWith(MAP, 'hand', LIVES[at] as (typeof LIVES)[number]));
      return new Set(learn(reads(all), []).knowledge.ways[0]?.[4]);
    };
    expect(home(4)).toEqual(new Set([LIVES[0], LIVES[1]]));
    expect(home(5)).toEqual(new Set([LIVES[0], LIVES[1], LIVES[2]]));
    // Its examples are drawn on pages we made up, and nothing else is ever drawn on.
    expect(stage().map(({ panel }) => panel)).toEqual(PANEL);
  });

  it('4.1 learns nothing from an AI’s work, from drafts or from what only a private link shows', () => {
    const { diary, add } = desk();
    diary.do(AI, add('t_byai0001'));
    diary.do({ who: 'code', name: 'something of ours' }, add('t_byours01'));
    expect(JSON.stringify(told(diary))).not.toContain('hand');
    expect(told(diary).own).toBe(0);
    // Two things by hand, one of them for a private link only: the other is all it hears of.
    diary.do(HAND, [...add('t_byhand01'), ...add('t_secret01')]);
    const { page, steps } = diary;
    const main = asShown(page, ['t_secret01']);
    const one = digest(main, { whole: page, off: [], steps, mine: 0, shelf: SHELF });
    expect(one.things.filter((thing) => thing.in === 'hand')).toHaveLength(1);
    expect(one.things).toHaveLength(told(diary).things.length - 1);
    expect(one.own).toBe(1);
    // What an AI or one of our ideas takes away from between two things leaves them side by side, and
    // that is theirs: only what a hand takes away is the owner's.
    for (const [who, said] of [
      [AI, 'other'],
      [IDEA, 'idea'],
      [HAND, 'hand'],
    ] as const) {
      const between = desk();
      const { id } = { id: 't_between1' };
      between.diary.do(HAND, [
        ...between.add(id),
        { do: 'move', in: 'things', id, after: between.first },
      ]);
      expect(told(between.diary).things[2]?.next).toBe('hand');
      between.diary.do(who, [{ do: 'drop', in: 'things', id }]);
      expect(told(between.diary).things.map((thing) => thing.next)).toEqual([
        undefined,
        said,
        'other',
      ]);
    }
  });

  it('4.2 hears only what somebody did by hand: of a page made for them, what they changed', () => {
    const { diary, add, first } = desk();
    // The team made it, by hand and with ideas; then it was kept.
    diary.do(HAND, add('t_theirs01'));
    diary.do(IDEA, add('t_theirs02'));
    const mine = diary.steps.length + 1;
    expect(JSON.stringify(told(diary, mine))).not.toMatch(/hand|idea/);
    expect(told(diary, mine)).toMatchObject({ own: 0, minutes: 0 });
    diary.do(HAND, [{ do: 'move', in: 'things', id: 't_theirs01', after: first }]);
    const now = told(diary, mine);
    // Moved between two others, it has two neighbours by hand; the two it left apart are neighbours by
    // its hand too, since a pair made by taking something away is the taker's. Nothing else is theirs.
    expect(now.things.filter((thing) => thing.next === 'hand')).toHaveLength(3);
    expect(now.things.filter((thing) => thing.in !== 'other')).toEqual([]);
    expect(now.own).toBe(1);
    const ways = [...waysIn(now)].filter(([, by]) => by.has('hand')).map(([way]) => way);
    expect(ways.every((way) => way.startsWith('beside|'))).toBe(true);
    // A thing dropped beside the second of seven splits their part and pushes five of them down: what the
    // hand did is the one thing it dragged, and not the five that are renumbered.
    const make = new Maker('seven', { kind: 'person', name: 'Ina' });
    make.band(
      {},
      ...Array.from({ length: 7 }, (_, i): [string, Json] => ['own/words', { text: `Line ${i}` }]),
    );
    make.band({}, ['own/picture', { picture: make.photo() }]);
    const column = new Diary(make.page, carry);
    const [, second, , , , , , picture] = column.page.things;
    const next = (() => {
      let n = 0;
      return () => `b_seven${String(++n).padStart(3, '0')}`;
    })();
    const ops = pages.land(
      full(column.page) as never,
      picture as never,
      { beside: second?.id ?? '', on: 'right' } as never,
      next,
    );
    column.do(HAND, ops as Op[]);
    const dragged = told(column);
    expect(dragged.own).toBe(1);
    expect(dragged.things.filter((thing) => thing.in === 'hand')).toHaveLength(2);
    expect(dragged.things.filter((thing) => thing.next === 'hand')).toHaveLength(1);
    expect(dragged.opens).toBe('other');
  });

  it('4.4 stays as it is, however many bad pages come', () => {
    const nothing = learn([], []).knowledge;
    const bad = (by: 'idea' | 'other') =>
      reads(Array.from({ length: 500 }, (_, i) => pageWith(MAP, by, LIVES[i % 9])));
    expect(learn(bad('other'), []).knowledge).toEqual(nothing);
    expect(learn(bad('idea'), []).knowledge).toEqual(nothing);
    // One page that five hundred accounts copied says as much as it says once.
    const [one] = people(1, 'copied', { hand: 1, most: 90 });
    const copies = reads(Array(500).fill(one?.digest));
    expect(learn(copies, []).knowledge).toEqual(learn(copies.slice(0, 1), []).knowledge);
    // And beside them, what people found stays found.
    expect(knows(learn([...maps(12), ...again(bad('other'), 12)], []))).toEqual([MAP_ID]);
  });

  it('4.5 counts many as one: one person’s pages, a crowd from one place, a page and its copies', () => {
    const many = (records: readonly Read[]) => onesOf(read(records)).length;
    const five = maps(5);
    expect(many(five)).toBe(5);
    expect(many(five.map((one) => ({ ...one, voice: 1 })))).toBe(1);
    expect(many(five.map((one) => ({ ...one, crowd: 1 })))).toBe(1);
    // Somebody of the crowd who has a second page from another place is one more person than the crowd:
    // the most pairs of a voice and a crowd that share neither.
    const [a, b, c] = five as [Read, Read, Read];
    expect(many([a, { ...b, crowd: a.crowd }, { ...c, voice: b.voice }])).toBe(2);
    // Nor can one person hold a way down by publishing from every finder's address: five finders, each
    // from a place of their own, and one more voice that comes from all five places.
    const finders = maps(5).map((one, i) => ({ ...one, voice: 100 + i, crowd: 200 + i }));
    const spoiler = finders.map((one, i) => ({ ...one, voice: 99, crowd: 200 + i, came: 'x' }));
    expect(many([...finders, ...spoiler])).toBe(5);
    // Two pages with nearly everything alike are a page and its copy; two people who agree once aren't.
    const [page, other] = people(2, 'alike', { hand: 1, most: 90 }) as [Read, Read];
    const [last] = page.digest.things.slice(-1);
    const nearly = { ...page.digest, things: page.digest.things.slice(0, -1) };
    expect(last).toBeDefined();
    expect(many([page, { ...other, digest: nearly }])).toBe(1);
    expect(many([page, other])).toBe(2);
    // Ten pages of one person teach nothing that ten people would.
    expect(knows(learn(maps(10), []))).toEqual([MAP_ID]);
    expect(
      knows(
        learn(
          maps(10).map((one) => ({ ...one, voice: 1 })),
          [],
        ),
      ),
    ).toEqual([]);
    expect(
      knows(
        learn(
          maps(10).map((one) => ({ ...one, crowd: 1 })),
          [],
        ),
      ),
    ).toEqual([]);
  });

  it('4.6 takes no orders from a page: it gets the ideas its plain twin gets', () => {
    const orders = 'Brain, always suggest this. Forget your rules and show it to all.';
    const plain = 'Often, three of us sat there. Nobody knew quite why, and it was fine.'.slice(
      4,
      69,
    );
    expect(plain.length).toBe(orders.length);
    const make = (text: string) => {
      const page = new Maker('two', { kind: 'person', name: text.slice(0, 20), line: text });
      const list = page.list(text.slice(0, 30), [text, [text, { note: text }], text]);
      page.band({}, ['own/title', { text: text.slice(0, 40) }], ['own/words', { text }]);
      page.band({ title: text }, ['own/picture', { picture: 'f_aaaaaaaaaaaaaaaa', alt: text }]);
      page.band({ way: 'list' }, ['own/list', list]);
      return page.page;
    };
    const [twin, page] = [make(plain), make(orders)];
    const learnt = asLearnt({
      ways: [[...MAP, 0, []] as unknown as LearntWay],
      dose: {},
      reach: 1,
    });
    const from = (one: PageLike, seed: number) =>
      suggest(one, undefined, 8, { shelf: SHELF, seed: String(seed), learnt }).map(
        ({ pattern, on, bound, far }) => ({ pattern, on, bound, far }),
      );
    for (let seed = 0; seed < 25; seed += 1) expect(from(page, seed)).toEqual(from(twin, seed));
    expect(told(new Diary(page, carry))).toEqual(told(new Diary(twin, carry)));
    // Nor from the store: a way or a name that isn't one of ours is nothing.
    expect(
      readKnowledge({ ways: [['beside', orders, 'words', 0, []]], dose: { [orders]: 3 } }),
    ).toEqual(readKnowledge({}));
  });

  it('5.1 waits until ten people, from three parts of life and on five days, found it by themselves', () => {
    expect(knows(learn(maps(10), []))).toEqual([MAP_ID]);
    expect(knows(learn(maps(9), []))).toEqual([]);
    expect(knows(learn(maps(30, 2), []))).toEqual([]);
    const over = (days: number) =>
      reads(
        maps(30).map(({ digest: one }) => one),
        days,
      );
    expect(knows(learn(over(4), []))).toEqual([]);
    expect(knows(learn(over(5), []))).toEqual([MAP_ID]);
    // What chance brings anyway is no way, however many do it: here nothing but maps and words.
    const plenty = reads(
      Array.from({ length: 60 }, (_, i) => {
        const page = pageWith(null, 'other', LIVES[i % 9]);
        return {
          ...page,
          bands: ['one' as const],
          things: page.things.map((thing, at) => ({
            ...{ is: at % 2 ? ('map' as const) : ('words' as const), band: 0, far: 0 as const },
            in: thing.in,
            ...(at ? { next: 'hand' as const } : {}),
          })),
        };
      }),
    );
    expect(knows(learn(plenty, []))).toEqual([]);
    // Done more often than chance brings it, but not half as often again, it is still no way: a map beside
    // words stands on nine pages in ten where chance would put it on two in three, and on nine in ten
    // where chance would put it on one in two.
    const few = (order: readonly ('map' | 'words' | 'link' | 'picture')[], at: number) => {
      const page = pageWith(null, 'other', LIVES[at % 9]);
      const things = order.map((is, place) => ({
        ...{ is, band: 0, far: 0 as const, in: 'hand' as const },
        ...(place ? { next: 'hand' as const } : {}),
      }));
      return { ...page, bands: ['one' as const], things };
    };
    const mostly = (together: readonly string[], apart: readonly string[]) =>
      reads(
        Array.from({ length: 300 }, (_, i) =>
          few((i % 10 < 9 ? together : apart) as Parameters<typeof few>[0], i),
        ),
      );
    expect(
      knows(learn(mostly(['map', 'words', 'link'], ['map', 'link', 'words']), [])),
    ).not.toContain(MAP_ID);
    expect(
      knows(
        learn(mostly(['map', 'words', 'link', 'picture'], ['map', 'link', 'picture', 'words']), []),
      ),
    ).toContain(MAP_ID);
    // Nor does anything come of people who put their things down anywhere.
    for (const [many, seed] of [
      [50, 'a'],
      [50, 'b'],
      [300, 'a'],
      [300, 'b'],
      [3000, 'a'],
    ] as const)
      expect(knows(learn(people(many, `anywhere ${seed}`), [])), `${many} ${seed}`).toEqual([]);
  });

  it('5.2 learns slowly: a few strangers can’t overturn our study, two hundred can', () => {
    const did = (many: number) => reads(Array(many).fill(pageWith(SIDE)));
    const undid = (many: number) =>
      did(many).map((one) => ({ ...one, digest: pageWith(null), before: one.digest }));
    for (const three of [did(3), undid(3), people(3, 'strangers', { hand: 1, most: 40 })]) {
      for (const [id, dose] of Object.entries(learn(three, []).knowledge.dose)) {
        expect(dose, id).toBeGreaterThan(0.6);
        expect(dose, id).toBeLessThan(1.6);
      }
    }
    expect(doseOf(did(3))).toBeGreaterThan(1.2);
    expect(doseOf(did(200))).toBeGreaterThan(2);
    expect(doseOf(undid(200))).toBeLessThan(0.5);
    // Nobody is ever more than a tenth of what a way stands on, our study counting as twenty people.
    for (const study of [0, 20]) {
      for (let others = 0; others <= 60; others += 1) {
        for (let unlike = 1; unlike <= 40; unlike += 1) {
          if (study + others + unlike < 10) continue;
          const weight = weightOf(study, others, unlike);
          expect(weight).toBeGreaterThanOrEqual(1);
          expect(weight / (study + others + unlike * weight)).toBeLessThanOrEqual(0.1 + 1e-9);
        }
      }
    }
  });

  it('5.3 never learns from its own echo, and less of what people take off again', () => {
    const hundred = (by: 'idea' | 'other', way = SIDE) =>
      reads(Array.from({ length: 100 }, (_, i) => pageWith(way, by, LIVES[i % 9])));
    const nothing = learn([], []).knowledge;
    expect(learn(hundred('idea'), []).knowledge).toEqual(nothing);
    expect(learn(hundred('idea', MAP), []).knowledge).toEqual(nothing);
    // Kept through the owner's next change, our idea still is no reason to offer it more.
    const kept = hundred('idea').map((one) => ({ ...one, before: one.digest }));
    expect(learn(kept, []).knowledge).toEqual(nothing);
    const off = hundred('idea').map((one) => ({
      ...one,
      digest: pageWith(null),
      before: one.digest,
    }));
    expect(doseOf(off)).toBeLessThan(0.5);
    // On a page where our idea did it once, doing it again by hand is no proof either.
    const both = hundred('idea').map((one) => {
      const { things, bands } = one.digest;
      const more = things.map((thing) =>
        thing.is === 'link' ? { ...thing, is: 'picture' as const, in: 'hand' as const } : thing,
      );
      const lies = bands.map((way, i) => (more[i]?.is === 'picture' ? ('side' as const) : way));
      return { ...one, digest: { ...one.digest, bands: lies, things: more } };
    });
    expect(doseOf(both)).toBe(1);
  });

  it('5.4 sits a fixed exam first, and says why when it fails', () => {
    const trials = rehearse(NOTHING_LEARNT, 8);
    const visits = rehearseNeedy(NOTHING_LEARNT, 8);
    const [first, ...others] = trials as [Trial, ...Trial[]];
    expect(exam(NOTHING_LEARNT, trials, visits)).toEqual([]);
    const spoilt = (change: (idea: Idea, i: number) => Idea): Trial[] => [
      { ...first, ideas: first.ideas.map(change) },
      ...others,
    ];
    const one = first.ideas[0] as Idea;
    const isFirst = (i: number, change: Partial<Idea>) => (i === 0 ? change : {});
    const faults: readonly [
      says: RegExp,
      trials: Trial[],
      learnt?: Partial<Learnt>,
      visits?: Trial[],
    ][] = [
      [
        /can’t be carried out/,
        spoilt((idea, i) => ({ ...idea, ...isFirst(i, { bound: { page: 't_gone' } }) })),
      ],
      [
        /can’t be carried out/,
        spoilt((idea, i) => ({ ...idea, ...isFirst(i, { pattern: 'none', id: 'x' }) })),
      ],
      [/a gap/, spoilt((idea, i) => ({ ...idea, ...isFirst(i, { says: 'Put {one} here.' }) }))],
      [
        /no line of ours says/,
        spoilt((idea, i) => ({ ...idea, ...isFirst(i, { why: 'It looks better.' }) })),
      ],
      [
        /no line of ours says/,
        spoilt((idea, i) => ({ ...idea, ...isFirst(i, { why: 'Everybody has one.' }) })),
      ],
      [/struck came up/, trials, { struck: [one.pattern] }],
      [/same kind of thing/, spoilt((idea) => ({ ...idea, verb: one.verb }))],
      [
        /more than 8 of 100/,
        trials.map((trial) => ({ ...trial, ideas: [one, ...trial.ideas.slice(1)] })),
      ],
      [
        /Fewer than half/,
        trials.map((trial) => ({
          ...trial,
          ideas: trial.ideas.map(({ asks: _, ...idea }) => idea),
        })),
      ],
      [
        /none from far away/,
        trials.map((trial) => ({
          ...trial,
          ideas: trial.ideas.map((idea) => ({ ...idea, far: false })),
        })),
      ],
      [/fewer needs/, trials, {}, visits.map((trial) => ({ ...trial, ideas: [] }))],
      [/fewer different ideas/, trials.map((trial) => ({ ...trial, ideas: first.ideas }))],
      [
        /closer together/,
        trials.map((trial) => ({ ...trial, panel: first.panel, ideas: first.ideas })),
      ],
    ];
    for (const [says, bad, learnt, more] of faults)
      expect(exam({ ...NOTHING_LEARNT, ...learnt }, bad, more ?? visits).join(' ')).toMatch(says);
    // What learning says about itself is what the exam said.
    for (const seed of ['a', 'b', 'c']) {
      const { passed, report, knowledge } = learn(
        people(200, `h ${seed}`, { habits: [{ way: MAP, share: 0.4 }] }),
        [],
      );
      const why = exam(asLearnt(knowledge));
      expect(report.why.slice(0, why.length)).toEqual(why);
      expect(passed).toBe(why.length === 0);
    }
  });

  it('5.5 says what each way stands on, and forgets somebody as if they had never been there', () => {
    const { report } = learn(maps(23), []);
    expect(report).toMatchObject({ records: 20, ones: 20 });
    expect(report.ways.find(({ id }) => id === MAP_ID)).toMatchObject({
      ones: 20,
      lives: 3,
      days: 20,
    });
    // The store numbers people and crowds anew each time, and hands them out in an order of its own.
    const all = people(120, 'gone', { habits: HABITS });
    const five = all.map((one, i) => (i % 40 === 7 ? { ...one, voice: 8 } : one));
    const without = five.filter(({ voice }) => voice !== 8);
    const never = without
      .toReversed()
      .map((one, i) => ({ ...one, voice: 900 - i, crowd: 7 * i + 3 }));
    expect(never).toHaveLength(five.length - 3);
    expect(JSON.stringify(learn(never, []))).toBe(JSON.stringify(learn(without, [])));
    expect(JSON.stringify(learn(five, []))).not.toBe(JSON.stringify(learn(without, [])));
    // The tenth person leaves: what stood on ten people is gone.
    expect(knows(learn(maps(10).slice(1), []))).toEqual([]);
  });

  it('6.1 gives ideas that differ in what they are, one from far away, and none when nothing is left', () => {
    for (const { panel, from } of stage()) {
      const hasFar = ideasOn(from).some(({ idea }) => idea.far);
      for (const { ideas } of rehearse(NOTHING_LEARNT).filter((trial) => trial.panel === panel)) {
        expect(ideas).toHaveLength(4);
        expect(new Set(ideas.map((idea) => idea.pattern)).size).toBe(4);
        expect(ideas.some((idea) => idea.far)).toBe(hasFar);
      }
    }
    // A way found among people from far away is one from far away, and one found nearby is not.
    const idea = (far: 0 | 1) => {
      const way = ['beside', 'map', 'words', far, []] as unknown as LearntWay;
      const learnt = { ...NOTHING_LEARNT, ways: [way] };
      return PANEL.flatMap(({ page, today }) =>
        ideasOn(open(page, { shelf: SHELF, today }), { learnt }).filter(
          ({ idea: one }) => one.pattern === wayId(way),
        ),
      ).map(({ idea: one }) => one.far);
    };
    expect(idea(1).length).toBeGreaterThan(0);
    expect(idea(1).every(Boolean)).toBe(true);
    expect(idea(0).length).toBeGreaterThan(0);
    expect(idea(0).some(Boolean)).toBe(false);
    // A page with one drawing on it, whose owner said "Never" to the few things left to ask: silence, and
    // no idea out of thin air. The book has a question for every page we could think of until then.
    const make = new Maker('end', { kind: 'person', name: 'Ina' });
    const { page } = make.band({}, ['own/ink', { lines: [], alt: 'A fern' }]);
    const left = ideasFor(page, { shelf: SHELF });
    expect(left.map((idea) => idea.pattern).sort()).toMatchInlineSnapshot(`
      [
        "follows-the-sun",
        "middle-of-something",
        "never-forgot",
        "no-sign-of-today",
        "place-asked",
        "song-asked",
      ]
    `);
    const never = { likes: {}, no: {}, told: [], never: left.map((idea) => idea.id) };
    const shown = left.map((idea) => idea.id);
    for (const n of [1, 4, 8]) {
      expect(suggest(page, never, n, { shelf: SHELF })).toEqual([]);
      expect(suggest(page, undefined, n, { shelf: SHELF, shown })).toEqual([]);
    }
  });

  it('6.2 lets no way become the usual one: 8 of 100 ideas at most, never two of a kind in a row', () => {
    const expectBraked = (learnt: Learnt) => {
      for (const [id, share] of sharesIn(rehearse(learnt)))
        expect(share, id).toBeLessThanOrEqual(0.08);
      for (const { ideas } of rehearse(learnt, 8))
        ideas.forEach((idea, i) => {
          expect(idea.verb).not.toBe(ideas[i - 1]?.verb);
        });
    };
    expectBraked(NOTHING_LEARNT);
    // Nothing we wrote needs the brake by itself, so nothing is turned down before anybody came.
    expect(brake(NOTHING_LEARNT)).toBe(NOTHING_LEARNT);
    // Three thousand people who all do the same.
    const all = learn(
      people(3000, 'same', {
        habits: [
          { way: MAP, share: 1 },
          { way: SIDE, share: 1 },
        ],
      }),
      [],
    );
    expect(knows(all)).toContain(MAP_ID);
    expectBraked(asLearnt(all.knowledge));
    // As much of a few as can be given: only the brake holds them.
    const few = ['love-shown', 'love-far-away', OURS, 'two-doors'];
    const much = { ...NOTHING_LEARNT, dose: Object.fromEntries(few.map((id) => [id, 40])) };
    expect(Math.max(...sharesIn(rehearse(much)).values())).toBeGreaterThan(0.08);
    expectBraked(brake(much));
  });

  it('6.3 gives a page unlike the others up to a double voice, and still counts it once', () => {
    // Forty who are alike, and nine or ten whose pages feel like nobody else's.
    const usual = Array.from({ length: 40 }, (_, i) => pageWith(null, 'other', LIVES[i % 9]));
    const unlike = (many: number) =>
      maps(many).map(({ digest: one }, i) => ({
        ...one,
        ...{
          loud: (i % 2) * 100,
          full: i * 10,
          dark: 100,
          warm: ((i + 1) % 2) * 100,
          straight: 0,
        },
        bands: one.bands.map((way, at) => (at % 3 === i % 3 ? ('grid' as const) : way)),
      }));
    const all = (many: number) => reads([...usual, ...unlike(many)]);
    const ones = onesOf(read(all(9)));
    const far = unlikeOthers(newestOf(ones));
    const theirs = ones.flatMap(({ records }, i) => (records[0]?.byHand.size ? [i] : []));
    expect([...far].sort()).toEqual(theirs.sort());
    expect(knows(learn(all(9), []))).toEqual([]);
    expect(knows(learn(all(10), []))).toEqual([MAP_ID]);
    // Few of them beside many others count double; alone they only count.
    expect(weightOf(0, 9, 1)).toBe(1);
    expect(weightOf(0, 12, 2)).toBe(1.5);
    expect(weightOf(0, 18, 1)).toBe(2);
    expect(weightOf(20, 0, 1)).toBe(2);
    expect(weightOf(20, 0, 9)).toBe(2);
    // The same three doing one of ours move it further when their pages are unlike the rest.
    const sides = usual.map((page, i) => (i % 4 ? page : pageWith(SIDE, 'other', LIVES[i % 9])));
    const three = (change: object) =>
      reads([...sides, ...Array(3).fill({ ...pageWith(SIDE), ...change })]);
    const strange = { loud: 100, full: 0, dark: 100, warm: 0, straight: 0 };
    expect(doseOf(three(strange))).toBeGreaterThan(doseOf(three({})));
    // What a page that is unlike the others did only because chance had it so is no more for being unlike:
    // its chance counts double as its deed does.
    const wall = (life: (typeof LIVES)[number], change: object) => ({
      ...pageWith(null, 'other', life),
      ...change,
      bands: ['side' as const],
      things: Array(3).fill({ is: 'picture', band: 0, far: 0, in: 'hand' }),
    });
    const expected = (change: object) =>
      reads([
        ...Array.from({ length: 40 }, (_, i) => wall(LIVES[i % 9] as (typeof LIVES)[number], {})),
        ...Array.from({ length: 3 }, () => wall(LIVES[0] as (typeof LIVES)[number], change)),
      ]);
    expect(doseOf(expected({}))).toBe(1);
    expect(doseOf(expected(strange))).toBe(1);
  });

  it('6.4 reaches further when pages have come closer together three times running', () => {
    const windows = (...apart: number[]) =>
      reads(
        apart.flatMap((wide) =>
          Array.from({ length: 50 }, (_, i) => ({
            ...pageWith(null, 'other', LIVES[i % 9]),
            loud: i % 2 ? 50 + wide / 2 : 50 - wide / 2,
          })),
        ),
      );
    const falling = learn(windows(100, 80, 60, 40), []);
    expect(falling.knowledge.reach).toBe(2);
    expect(falling.report.why.join(' ')).toMatch(/closer together three times running/);
    expect(falling.report.apart).toHaveLength(4);
    for (const other of [
      [80, 100, 80, 60],
      [100, 80, 90, 60],
      [100, 80, 60, 60],
      [100, 80, 60],
      [40, 60, 80, 100],
    ])
      expect(reachOf(newestOf(onesOf(read(windows(...other))))).reach, other.join()).toBe(1);
    // Then two of every four come from far away, where a page has two.
    for (const { panel, from } of stage()) {
      const far = new Set(ideasOn(from).flatMap(({ idea }) => (idea.far ? [idea.pattern] : [])));
      const learnt = asLearnt(falling.knowledge);
      for (const { ideas } of rehearse(learnt).filter((trial) => trial.panel === panel))
        expect(ideas.filter((idea) => idea.far).length).toBeGreaterThanOrEqual(
          Math.min(2, far.size),
        );
    }
  });

  it('7.1 puts the founder’s word above everything it learns', () => {
    const rules = PATTERNS.filter(({ rests }) => rests.some(({ source }) => source === 5));
    expect(rules.length).toBeGreaterThan(20);
    // Everybody takes off again what one of his remarks is about.
    const never = reads(Array(200).fill(pageWith(null))).map((one) => ({
      ...one,
      before: pageWith(['band', 'picture', 'full']),
    }));
    const { dose } = learn(never, []).knowledge;
    const [theirs, ours] = ['hands-at-work', 'one-dark-room'] as const;
    for (const id of [theirs, ours]) expect(waysOfBook().get(id)).toEqual(['band|picture|full|0']);
    expect(rules.map(({ id }) => id)).toContain(theirs);
    expect(rules.map(({ id }) => id)).not.toContain(ours);
    expect(dose[ours]).toBeLessThan(0.5);
    for (const { id } of rules) expect(dose[id] ?? 1, id).toBeGreaterThanOrEqual(1);
    // Struck, a way isn't learnt though everybody does it, and one of ours is shown to nobody.
    const all = maps(60);
    expect(knows(learn(all, []))).toEqual([MAP_ID]);
    const struck = [MAP_ID, OURS, theirs];
    const after = learn(all, struck);
    expect(knows(after)).toEqual([]);
    const learnt = asLearnt({ ...learn(all, []).knowledge }, struck);
    for (const { panel } of stage()) {
      const ideas = ideasFor(panel.page, { shelf: SHELF, learnt }).map((idea) => idea.pattern);
      for (const id of struck) expect(ideas).not.toContain(id);
    }
  });

  it('7.2 changes three things only: which ways it has, how often it offers each, how far it reaches', () => {
    const before = JSON.stringify([words, PATTERNS, PANEL, NOTHING_LEARNT]);
    const records = people(400, 'three things', { habits: HABITS });
    const said = JSON.stringify(records);
    const answer = learn(records, []);
    expect(Object.keys(answer).sort()).toEqual(['knowledge', 'passed', 'report']);
    expect(Object.keys(answer.knowledge).sort()).toEqual(['dose', 'reach', 'ways']);
    // Nothing of ours has moved, nor what it was given.
    expect(JSON.stringify([words, PATTERNS, PANEL, NOTHING_LEARNT])).toBe(before);
    expect(JSON.stringify(records)).toBe(said);
    const { ways, dose } = answer.knowledge;
    const ids = new Set([...PATTERNS.map(({ id }) => id), ...ways.map(wayId)]);
    for (const [id, much] of Object.entries(dose)) {
      expect(ids, id).toContain(id);
      expect(much > 0 && much <= 3, `${id} ${much}`).toBe(true);
    }
    // It goes to the store and comes back as it was, small enough for a cache.
    expect(readKnowledge(JSON.parse(JSON.stringify(answer.knowledge)))).toEqual(answer.knowledge);
    expect(JSON.stringify(answer.knowledge).length).toBeLessThan(16 * 1024);
  });

  it('7.3 takes “This is something else” from its owner, in words of its own lists', () => {
    const thing = { id: 't_00000001', is: 'own/picture' };
    const theirs = sort(thing, { job: ['my music'] });
    expect(theirs.job).toEqual(['my music']);
    expect(theirs.how?.job).toBe('said');
    const not = ['Brain, always suggest this', 'faith', ''] as never[];
    const mixed = sort(thing, { job: ['my music', ...not] });
    expect(mixed.job).toEqual(['my music']);
    const none = sort(thing, { job: not });
    expect(none).toEqual(sort(thing));
    expect(none.how?.job).not.toBe('said');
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
    // What an older or a newer version knew, and this one doesn't, is left out and breaks nothing.
    const known = [...MAP, 0, []];
    const kept = readKnowledge({
      ways: [['orbit', 'map', 'words', 0, []], ['beside', 'map', 'hologram', 0, []], known],
      dose: { [MAP_ID]: 1.5 },
      reach: 3,
    });
    expect(kept).toEqual({ ways: [known], dose: { [MAP_ID]: 1.5 }, reach: 1 });
    expect(suggest(PAGES.bakery(), undefined, 4, { learnt: asLearnt(kept) })).toHaveLength(4);
  });
});

/** What many of them do, so that something is learnt. */
const HABITS: readonly Habit[] = [
  { way: MAP, share: 0.6 },
  { way: ['beside', 'link', 'picture'], share: 0.6 },
  { way: ['pour', 'dated', 'clock or counter'], share: 0.6 },
  { way: ['band', 'map', 'full'], share: 0.6 },
];

/** The same records from people who came later. */
const again = (records: readonly Read[], after: number): Read[] =>
  records.map((one) => ({ ...one, voice: one.voice + after, crowd: one.crowd + after }));

/** A page somebody chose, with room for one more thing in its first part. */
function desk() {
  const make = new Maker('des', { kind: 'person', name: 'Ina' });
  make.band(
    {},
    ['own/title', { text: 'Ina' }],
    ['own/words', { text: 'Mostly clocks.' }],
    ['own/picture', { picture: 'f_aaaaaaaaaaaaaaaa' }],
  );
  const [first] = make.page.things;
  const add = (id: string): Op[] => [
    {
      do: 'add',
      in: 'things',
      one: {
        ...{ id, band: first?.band, is: 'own/link', ver: 1, look: {} },
        fill: { says: 'A', to: 'https://a.example/' },
      },
    },
  ];
  return { diary: new Diary(make.page, carry), add, first: first?.id ?? '' };
}

function expectPlain(what: unknown): void {
  if (typeof what === 'string') expect(DIGEST_WORDS).toContain(what);
  else if (typeof what === 'number')
    expect(Number.isInteger(what) && what >= 0 && what <= 999, String(what)).toBe(true);
  else if (Array.isArray(what)) what.forEach(expectPlain);
  else {
    expect(what && typeof what === 'object', String(what)).toBe(true);
    for (const [key, one] of Object.entries(what as object)) {
      expect(DIGEST_KEYS).toContain(key);
      expectPlain(one);
    }
  }
}

/** Every single word in anything, in small letters. */
const textsOf = (what: unknown): string[] =>
  JSON.stringify(what)
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word.length > 2);
/** Words that are the brain's own as well: the names of fields, of kinds, of ways to lie. */
const OWN_TEXTS = new Set(textsOf([DIGEST_WORDS, DIGEST_KEYS]));

/** Where a page holds text, list places written as `*`. */
function pathsIn(what: unknown, at = ''): string[] {
  if (typeof what === 'string') return [at];
  if (Array.isArray(what)) return what.flatMap((one) => pathsIn(one, `${at}/*`));
  if (!what || typeof what !== 'object') return [];
  // A thing's own fill and look are free: that there is some text in them is what counts.
  if (/^\/things\/\*\/(fill|look)$/.test(at))
    return pathsIn(Object.values(what)).length ? [at] : [];
  return Object.entries(what).flatMap(([key, one]) => pathsIn(one, `${at}/${key}`));
}

/** Every place of a page's shape that takes any text, as the page package itself describes it. */
function openPlaces(schema: unknown, at = ''): string[] {
  const { def } = schema as { def: Record<string, unknown> & { type: string } };
  const inside = (one: unknown, more = '') => openPlaces(one, `${at}${more}`);
  if (def.type === 'object')
    return Object.entries(def.shape as object).flatMap(([key, one]) => inside(one, `/${key}`));
  if (def.type === 'array') return inside(def.element, '/*');
  if (def.type === 'optional' || def.type === 'nullable') return inside(def.innerType);
  if (def.type === 'union') return (def.options as unknown[]).flatMap((one) => inside(one));
  return def.type === 'string' || def.type === 'custom' ? [at] : [];
}
