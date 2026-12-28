import { describe, expect, expectTypeOf, it } from 'vitest';
import type { z } from 'zod';
import { apply, clean } from './apply.ts';
import { emptyPage, isEmpty, withoutEmpty } from './empty.ts';
import { fit as check, type FitCode, faint, heavy, newStops, type Screen } from './fit.ts';
import { chosen, lastGesture, lastUndo, takeBack } from './history.ts';
import { newCode, newId } from './ids.ts';
import { LIMITS } from './limits.ts';
import type { ElementRecord, Records } from './record.ts';
import { resolve } from './resolve.ts';
import {
  bandSchema,
  type factsSchema,
  type linkSchema,
  linkTo,
  type opSchema,
  pageSchema,
  type stepSchema,
  thingSchema,
} from './schema.ts';
import type { Band, Facts, Json, Link, Op, Page, Step, Thing } from './types.ts';
import { words } from './words.ts';

const board: ElementRecord = {
  key: 'test/board',
  version: 1,
  plug: 1,
  name: 'The board',
  says: 'A board',
  remix: 'all',
  fill: {
    title: { kind: 'text', ask: 'What is it called?', max: 10 },
    rows: {
      kind: 'list',
      max: 3,
      of: {
        kind: 'group',
        fields: { what: { kind: 'text', max: 40 }, cost: { kind: 'text', max: 10 } },
      },
    },
    site: { kind: 'link' },
  },
  look: {
    paper: {
      kind: 'choice',
      options: [
        { name: 'news', label: 'Newsprint' },
        { name: 'kraft', label: 'Brown' },
      ],
    },
  },
  starts: ['title'],
  about: ['fill.title', 'fill.rows.*.what'],
  recipes: [
    { as: 'board', to: 'rows', takes: 'list', most: 2, map: { what: 'name', cost: 'price' } },
  ],
};
const shelf: Records = {
  get: (is, ver) =>
    ['test/board', 'core/board'].includes(is) && ver === 1 ? { ...board, key: is } : undefined,
};
const thing = (id: string, more: Partial<Thing> = {}): Thing => ({
  id,
  band: 'b_one',
  is: 'own/words',
  ver: 1,
  fill: { text: 'Hello' },
  look: {},
  ...more,
});
const page = (more: Partial<Page> = {}): Page =>
  clean({
    ...emptyPage('person', 'Mali'),
    bands: [{ id: 'b_one', room: '', way: 'one' }],
    ...more,
  });
const codes = (value: unknown, screen?: Screen): FitCode[] =>
  check(value, shelf, screen).map((one) => one.code);

describe('the shapes', () => {
  it('are the same as zod and as types', () => {
    expectTypeOf<z.infer<typeof pageSchema>>().toEqualTypeOf<Page>();
    expectTypeOf<z.infer<typeof bandSchema>>().toEqualTypeOf<Band>();
    expectTypeOf<z.infer<typeof factsSchema>>().toEqualTypeOf<Facts>();
    expectTypeOf<z.infer<typeof linkSchema>>().toEqualTypeOf<Link>();
    expectTypeOf<z.infer<typeof stepSchema>>().toEqualTypeOf<Step>();
    expectTypeOf<z.infer<typeof opSchema>>().toEqualTypeOf<Op>();
  });

  it('take a new page, new ids, and nothing they do not know', () => {
    expect(pageSchema.safeParse(emptyPage('organisation', 'Choir')).success).toBe(true);
    const id = newId('thing');
    expect(thingSchema.safeParse(thing(id)).success).toBe(true);
    expect(thingSchema.safeParse({ ...thing(id), more: 1 }).success).toBe(false);
    expect(thingSchema.safeParse(thing(id, { is: 'own/nothing' })).success).toBe(false);
    expect(
      bandSchema.safeParse({ id: newId('band'), room: newId('room'), way: 'free' }).success,
    ).toBe(true);
    expect(newCode()).toMatch(/^[A-Za-z0-9]{22}$/);
    expect(new Set(Array.from({ length: 1000 }, () => newId('thing'))).size).toBe(1000);
  });

  it('let a link lead only to https, mail or a telephone', () => {
    for (const to of ['https://a.example/x?y=1', 'mailto:a@b.example', 'tel:+66812345678']) {
      expect(linkTo.safeParse(to).success, to).toBe(true);
    }
    for (const to of [
      'javascript:alert(1)',
      'http://a.example',
      'data:text/html,x',
      ' https://a.example',
      'https:// a',
    ]) {
      expect(linkTo.safeParse(to).success, to).toBe(false);
    }
  });
});

describe('the check on a page', () => {
  it('finds nothing on a good page', () => {
    expect(check(page({ things: [thing('t_aaaaaaaa')] }), shelf)).toEqual([]);
  });

  it('stops what is not a page, or has no place in an element', () => {
    expect(codes(null)).toEqual(['shape']);
    expect(codes({ ...page(), more: 1 })).toEqual(['shape']);
    const at = (fill: Json, is = 'test/board', look: Json = {}) =>
      codes(page({ things: [thing('t_aaaaaaaa', { is, fill, look })] }));
    expect(at({ title: 'ok' })).toEqual([]);
    expect(at({ title: 'ok', script: 'x' })).toEqual(['shape']);
    expect(at({ title: 'ok', script: 'x' }, 'core/board')).toEqual(['locked']);
    expect(at({ title: 5 })).toEqual(['shape']);
    expect(at({ title: 'far too long for it' })).toEqual(['full']);
    expect(at({ title: 'ok', site: 'javascript:x' })).toEqual(['shape']);
    expect(at({ title: 'ok', rows: [{ id: 'i_1', what: 'x', price: 'y' }] })).toEqual(['shape']);
    expect(at({ title: 'ok' }, 'test/board', { paper: 'silk' })).toEqual(['shape']);
    const twice = [thing('t_aaaaaaaa'), thing('t_aaaaaaaa')];
    expect(codes({ ...page(), things: twice })).toEqual(['shape']);
  });

  it("lets an entry keep what the element's own recipe wrote into it, and nothing else", () => {
    const records: Records = {
      get: () => ({
        ...board,
        recipes: [
          {
            as: 'board',
            to: 'rows',
            takes: 'list',
            map: { what: 'name' },
            set: { tilt: 2 },
            vary: { cost: ['free', 'whatever you like'] },
          },
        ],
      }),
    };
    const has = (row: { [name: string]: Json }) =>
      check(
        page({ things: [thing('t_aaaaaaaa', { is: 'test/board', fill: { rows: [row] } })] }),
        records,
      )
        .filter((one) => one.stop)
        .map((one) => one.says);
    expect(has({ id: 'i_aaaaaaaa', what: 'Bread', tilt: 2, cost: 'whatever you like' })).toEqual(
      [],
    );
    expect(has({ id: 'i_aaaaaaaa', tilt: 3 })).toHaveLength(1);
    expect(has({ id: 'i_aaaaaaaa', cost: 'more than ten letters' })).toHaveLength(1);
  });

  it('stops what is gone', () => {
    expect(codes(page({ things: [thing('t_aaaaaaaa', { is: 'test/board', ver: 9 })] }))).toEqual([
      'gone',
    ]);
    expect(codes(page({ things: [thing('t_aaaaaaaa', { band: 'b_no' })] }))).toEqual(['gone']);
    const from = thing('t_aaaaaaaa', {
      is: 'test/board',
      fill: { title: 'a', rows: { $from: 'lists/l_no' } },
    });
    expect(codes(page({ things: [from] }))).toEqual(['gone']);
    const picture = thing('t_aaaaaaaa', {
      is: 'own/picture',
      fill: { picture: 'f_aaaaaaaaaaaaaaaa' },
    });
    expect(codes(page({ things: [picture] }), { files: new Set<string>() })).toEqual(['gone']);
    expect(codes(page({ things: [picture] }))).toEqual([]);
  });

  it('stops what is too much', () => {
    const many = Array.from({ length: 121 }, () => thing(newId('thing')));
    const [found] = check(page({ things: many }), shelf);
    expect(found).toMatchObject({ code: 'full', stop: true, says: 'A page can have 120 things.' });
    const long = Array.from({ length: 70 }, () =>
      thing(newId('thing'), { fill: { text: 'x'.repeat(3900) } }),
    );
    expect(codes(page({ things: long }))).toEqual(['full']);
  });

  it('keeps where a thing came from, and what an AI may not touch', () => {
    const was = page({
      things: [
        thing('t_aaaaaaaa', { from: { by: 'Ann' } }),
        thing('t_bbbbbbbb', { is: 'core/board', fill: { title: 'a' } }),
      ],
    });
    const codesAfter = (op: Op, who: 'hand' | 'ai') =>
      codes(apply(was, [op]).page, { was, by: { who } });
    expect(codesAfter({ do: 'cut', at: 'things/t_aaaaaaaa/from' }, 'hand')).toEqual(['locked']);
    expect(codesAfter({ do: 'drop', in: 'things', id: 't_aaaaaaaa' }, 'hand')).toEqual([]);
    const title: Op = { do: 'set', at: 'things/t_bbbbbbbb/fill/title', to: 'b' };
    expect(codesAfter(title, 'hand')).toEqual([]);
    expect(codesAfter(title, 'ai')).toEqual(['locked']);
    expect(
      codesAfter({ do: 'set', at: 'things/t_bbbbbbbb/look/paper', to: 'kraft' }, 'ai'),
    ).toEqual([]);
    expect(codesAfter({ do: 'set', at: 'open', to: true }, 'ai')).toEqual(['locked']);
  });

  it('refuses only what a change brought', () => {
    const was = page({ things: [thing('t_aaaaaaaa', { is: 'test/gone' })] });
    const now = apply(was, [{ do: 'set', at: 'name', to: 'New' }]).page;
    expect(newStops(was, now, shelf)).toEqual([]);
    const worse = apply(was, [{ do: 'set', at: 'name', to: '' }]).page;
    expect(newStops(was, worse, shelf)).toHaveLength(1);
  });

  it('warns of empty, covered and small', () => {
    const empty = page({ things: [thing('t_aaaaaaaa', { is: 'test/board', fill: {} })] });
    expect(check(empty, shelf)).toMatchObject([{ code: 'empty', id: 't_aaaaaaaa', stop: false }]);
    expect(isEmpty(empty, empty.things[0] as Thing, shelf)).toBe(true);
    expect(withoutEmpty(empty, shelf).things).toEqual([]);

    const either: Records = { get: () => ({ ...board, starts: ['title|line'] }) };
    const lined = page({
      things: [thing('t_aaaaaaaa', { is: 'test/board', fill: { line: 'b' } })],
    });
    expect(isEmpty(lined, lined.things[0] as Thing, either)).toBe(false);
    expect(isEmpty(empty, empty.things[0] as Thing, either)).toBe(true);

    const at = (x: number) => ({ phone: { x, y: 0, w: 100, h: 100, r: 0 } });
    const free = (x: number, is = 'own/picture') =>
      codes(
        page({
          bands: [{ id: 'b_one', room: '', way: 'free' }],
          things: [
            thing('t_aaaaaaaa', { at: at(0) }),
            thing('t_bbbbbbbb', { is, fill: { picture: 'f_aaaaaaaaaaaaaaaa' }, at: at(x) }),
          ],
        }),
      );
    expect(free(50)).toEqual(['covered']);
    expect(free(95)).toEqual([]);
    expect(free(50, 'own/ink')).toEqual([]);
    expect(
      codes(page({ things: [thing('t_aaaaaaaa')] }), {
        words: [{ id: 't_aaaaaaaa', px: 13, wide: true }],
      }),
    ).toEqual(['small']);
  });

  it('measures words against their ground, and the first screen', () => {
    expect(faint({ id: 'x', ink: '#777777', behind: '#888888' })).toMatchObject({
      code: 'faint',
      stop: false,
    });
    expect(faint({ ink: '#111111', behind: '#ffffff' })).toBeNull();
    const parts = [
      { id: 'a', name: 'The board', bytes: 100 },
      { id: 'b', name: 'The song', bytes: 500 * 1024 },
    ];
    expect(heavy(parts)).toMatchObject({ code: 'heavy', id: 'b', stop: true });
    expect(heavy(parts.slice(0, 1))).toBeNull();
  });
});

describe('pouring', () => {
  const full = page({
    lists: [
      {
        id: 'l_one',
        name: 'Breads',
        items: [
          { id: 'i_1', name: 'Rye', off: true },
          { id: 'i_2', name: 'Roll' },
          { id: 'i_3', name: 'Bun' },
        ],
      },
    ],
    things: [
      thing('t_aaaaaaaa', {
        is: 'test/board',
        fill: {
          title: { $from: 'name' },
          rows: { $from: 'lists/l_one', as: 'board' },
          site: { $from: 'facts/no' },
        },
      }),
    ],
  });

  it('fills a list by the recipe, and leaves out what is not there', () => {
    expect(resolve(full, full.things[0] as Thing, board)).toEqual({
      title: 'Mali',
      rows: [
        { id: 'i_1', what: 'Rye', off: true },
        { id: 'i_2', what: 'Roll' },
      ],
    });
  });

  it('gives the words of a page in reading order', () => {
    expect(words(full, shelf).map((one) => one.says)).toEqual(['Mali', 'Mali', 'Rye', 'Roll']);
  });
});

describe('taking back', () => {
  const step = (n: number, more: Partial<Step> = {}): Step => ({
    n,
    ref: `ref${n}`,
    by: { who: 'hand' },
    says: `Did ${n}`,
    ops: [],
    back: [],
    at: '2026-12-28T00:00:00Z',
    ...more,
  });
  const numbers = (steps: Step[]) => steps.map((one) => one.n);

  it('takes the last gesture whole, then the one before, and brings them back', () => {
    const steps = [step(1), step(2, { of: 'turn' }), step(3, { of: 'turn' })];
    expect(numbers(lastGesture(steps))).toEqual([3, 2]);
    steps.push(step(4, { undoes: 3, of: 'u1' }), step(5, { undoes: 2, of: 'u1' }));
    expect(numbers(lastGesture(steps))).toEqual([1]);
    expect(numbers(lastUndo(steps))).toEqual([5, 4]);
    steps.push(step(6, { undoes: 5, of: 'r1' }), step(7, { undoes: 4, of: 'r1' }));
    expect(numbers(lastUndo(steps))).toEqual([]);
    expect(numbers(lastGesture(steps))).toEqual([7, 6]);
    steps.push(step(8, { undoes: 7 }), step(9, { undoes: 6 }), step(10));
    expect(numbers(lastUndo(steps))).toEqual([]);
    // an idea of ours that somebody took is something new as well; what an AI does beside them isn't
    const undone = [step(1), step(2, { undoes: 1 })];
    const idea = { by: { who: 'code' as const, name: 'idea' } };
    expect(numbers(lastUndo([...undone, step(3, idea)]))).toEqual([]);
    expect(numbers(lastUndo([...undone, step(3, { by: { who: 'ai', name: 'Claude' } })]))).toEqual([
      2,
    ]);
  });

  it('chooses one step, one turn, or everything an AI did', () => {
    const ai = { by: { who: 'ai' as const, name: 'Claude' } };
    const steps = [step(1), step(2, { ...ai, of: 'a' }), step(3), step(4, { ...ai, of: 'b' })];
    expect(numbers(chosen(steps, { n: 1 }))).toEqual([1]);
    expect(numbers(chosen(steps, { of: 'a' }))).toEqual([2]);
    expect(numbers(chosen(steps, { ai: true }))).toEqual([4, 2]);
    expect(takeBack(step(4, { says: 'Moved the bread' })).says).toBe('Took back: Moved the bread');
    const back = step(5, { undoes: 4, says: 'Took back: Moved the bread' });
    expect(takeBack(back).says).toBe('Brought back: Moved the bread');
    expect(takeBack(step(6, { says: 'x'.repeat(80) })).says).toHaveLength(LIMITS.says);
  });
});
