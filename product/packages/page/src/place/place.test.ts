import { describe, expect, it } from 'vitest';
import { apply } from '../apply.ts';
import type { Band, Page, Thing } from '../types.ts';
import { cells } from './cells.ts';
import { type Landing, land } from './land.ts';
import { keepIn, PHONE, tallOf, wideBox } from './loose.ts';
import { near, reading, thingsOf } from './reading.ts';
import { fillsRows } from './rows.ts';

const thing = (id: string, band: string, is = 'own/words', more: Partial<Thing> = {}): Thing => ({
  id,
  band,
  is,
  ver: 1,
  fill: {},
  look: {},
  ...more,
});
const band = (id: string, way: Band['way'] = 'one', more: Partial<Band> = {}): Band => ({
  id,
  room: '',
  way,
  ...more,
});
const page = (bands: Band[], things: Thing[]): Page =>
  ({ bands, things, rooms: [], lists: [] }) as unknown as Page;

/** The page as words: every band with its way and what stands in it. */
const drawn = (one: Page) =>
  one.bands
    .map(
      (it) =>
        `${it.way}(${thingsOf(one, it.id)
          .map((x) => x.id)
          .join(' ')})`,
    )
    .join(' ');

const go = (from: Page, id: string, where: Landing, is?: Thing) => {
  let made = 0;
  const one = is ?? (from.things.find((it) => it.id === id) as Thing);
  const ops = land(from, one, where, () => {
    made += 1;
    return `n${made}`;
  });
  const { page: to, left, back } = apply(from, ops);
  expect(left).toEqual([]);
  // Whatever a hand does, one step back brings the page as it was.
  expect(drawn(apply(to, back).page)).toBe(drawn(from));
  return to;
};

const start = page(
  [band('b1'), band('b2', 'side'), band('b3', 'one', { title: 'Hours' })],
  [thing('a', 'b1'), thing('b', 'b1'), thing('c', 'b1'), thing('d', 'b2'), thing('e', 'b2')],
);

describe('where a thing comes down', () => {
  it('moves inside its part, first and last', () => {
    expect(drawn(go(start, 'c', { band: 'b1', after: null }))).toBe('one(c a b) side(d e) one()');
    expect(drawn(go(start, 'a', { band: 'b1', after: 'c' }))).toBe('one(b c a) side(d e) one()');
  });

  it('changes nothing where it already stands', () => {
    const none: Landing[] = [
      { band: 'b1', after: 'a' },
      { band: 'b1', after: 'b' },
    ];
    for (const where of none) {
      expect(land(start, start.things[1] as Thing, where, () => 'n')).toEqual([]);
    }
  });

  it('gets a part of its own between two others', () => {
    expect(drawn(go(start, 'a', { below: 'b1', room: '' }))).toBe(
      'one(b c) one(a) side(d e) one()',
    );
    expect(drawn(go(start, 'a', { below: null, room: '' }))).toBe(
      'one(a) one(b c) side(d e) one()',
    );
  });

  it('takes an empty part away behind it, but never one with words of its own', () => {
    const two = page(
      [band('b1'), band('b2'), band('b3', 'one', { title: 'Hours' })],
      [thing('a', 'b1'), thing('b', 'b2'), thing('c', 'b3')],
    );
    expect(drawn(go(two, 'a', { band: 'b2', after: 'b' }))).toBe('one(b a) one(c)');
    expect(drawn(go(two, 'c', { band: 'b2', after: 'b' }))).toBe('one(a) one(b c) one()');
  });

  it('lies beside a single thing: the part itself turns', () => {
    const two = page([band('b1'), band('b2')], [thing('a', 'b1'), thing('b', 'b2')]);
    expect(drawn(go(two, 'b', { beside: 'a', on: 'right' }))).toBe('side(a b)');
    expect(drawn(go(two, 'b', { beside: 'a', on: 'left' }))).toBe('side(b a)');
  });

  it('lies beside one of several: those two get a part, the others stay above and below', () => {
    expect(drawn(go(start, 'd', { beside: 'b', on: 'right' }))).toBe(
      'one(a) side(b d) one(c) side(e) one()',
    );
    expect(drawn(go(start, 'd', { beside: 'a', on: 'left' }))).toBe(
      'side(d a) one(b c) side(e) one()',
    );
  });

  it('joins a row, which gets a column more', () => {
    const to = go(start, 'a', { beside: 'd', on: 'left' });
    expect(drawn(to)).toBe('one(b c) side(a d e) one()');
    expect(to.bands.find((it) => it.id === 'b2')?.wide).toBe(3);
  });

  it('puts something new exactly there', () => {
    expect(drawn(go(start, 'x', { band: 'b1', after: 'a' }, thing('x', '')))).toBe(
      'one(a x b c) side(d e) one()',
    );
  });

  it('keeps its place in a loose part, and loses it outside of one', () => {
    const box = { x: 20, y: 30, w: 100, h: 80, r: 4 };
    const loose = page(
      [band('b1', 'free'), band('b2')],
      [thing('a', 'b1', 'own/picture', { at: { phone: box } }), thing('b', 'b1'), thing('c', 'b2')],
    );
    const out = go(loose, 'a', { band: 'b2', after: null });
    expect(out.things.find((it) => it.id === 'a')?.at).toBeUndefined();
    const into = go(
      loose,
      'c',
      { band: 'b1', after: 'b' },
      {
        ...(loose.things[2] as Thing),
        at: { phone: box },
      },
    );
    expect(into.things.find((it) => it.id === 'c')?.at).toEqual({ phone: box });
  });
});

describe('what stands in one column', () => {
  const side = band('s', 'side');
  it('keeps words that follow each other together beside a photograph', () => {
    const all = [
      thing('a', 's', 'own/title'),
      thing('b', 's', 'own/words'),
      thing('c', 's', 'own/picture'),
    ];
    expect(cells(side, all).map((one) => one.map((it) => it.id))).toEqual([['a', 'b'], ['c']]);
  });
  it('gives each of two things its own column, words or not', () => {
    expect(cells(side, [thing('a', 's'), thing('b', 's')])).toHaveLength(2);
  });
  it('counts what a wide one takes: words beside a picture of two columns share the third', () => {
    const all = [
      thing('a', 's', 'own/picture', { span: 2 }),
      thing('b', 's', 'own/title'),
      thing('c', 's', 'own/words'),
    ];
    const ids = cells({ ...side, wide: 3 }, all).map((one) => one.map((it) => it.id));
    expect(ids).toEqual([['a'], ['b', 'c']]);
  });
  it('gives a title over nothing but words the first column, and shares the words out', () => {
    const all = [
      thing('a', 's', 'own/title'),
      ...['b', 'c', 'd'].map((id) => thing(id, 's', 'own/words')),
    ];
    const ids = (wide?: 3) =>
      cells(wide ? { ...side, wide } : side, all).map((one) => one.map((it) => it.id));
    expect(ids()).toEqual([['a'], ['b', 'c', 'd']]);
    expect(ids(3)).toEqual([['a'], ['b', 'c'], ['d']]);
  });
  it('lays all words over the one that fills the screen', () => {
    const all = [thing('a', 'f', 'own/title'), thing('b', 'f', 'own/picture'), thing('c', 'f')];
    expect(cells(band('f', 'full'), all).map((one) => one.map((it) => it.id))).toEqual([
      ['b'],
      ['a', 'c'],
    ]);
  });
});

describe('a loose part', () => {
  it('never lets anything out at the sides, however it is turned', () => {
    for (let r = -180; r <= 180; r += 15) {
      for (const x of [-500, 0, 300, 900]) {
        const box = keepIn({ x, y: -40, w: 300, h: 120, r }, PHONE);
        const turn = (box.r * Math.PI) / 180;
        const half = (box.w * Math.abs(Math.cos(turn)) + box.h * Math.abs(Math.sin(turn))) / 2;
        const middle = box.x + box.w / 2;
        expect(middle - half).toBeGreaterThanOrEqual(-0.2);
        expect(middle + half).toBeLessThanOrEqual(PHONE + 0.2);
      }
    }
  });
  it('is on a laptop what it is on a phone, larger, until somebody arranges it there', () => {
    const phone = { x: 10, y: 20, w: 100, h: 50, r: 3 };
    expect(wideBox({ phone })).toEqual({ x: 270, y: 40, w: 200, h: 100, r: 3 });
    const wide = { x: 1, y: 2, w: 3, h: 4, r: 5 };
    expect(wideBox({ phone, wide })).toEqual(wide);
  });
  it('is as tall as what lies in it', () => {
    const low = thing('a', 'b', 'own/picture', {
      at: { phone: { x: 0, y: 700, w: 100, h: 100, r: 0 } },
    });
    expect(tallOf({}, [low]).phone).toBe(812);
    expect(tallOf({ tall: 900 }, [low]).phone).toBe(900);
  });
});

it('reads from top to bottom, and knows the neighbours over the edge of a part', () => {
  expect(reading(start).map((one) => one.id)).toEqual(['a', 'b', 'c', 'd', 'e']);
  expect(near(start, 'c').after?.id).toBe('d');
  expect(near(start, 'a').before).toBeUndefined();
});

describe('photographs in rows', () => {
  it.each([
    [[1.5, 1.5], true],
    [[1.5], false],
    [[1.5, 1.5, 1.5], false],
    [[1.5, 1.5, 1.5, 1.5], true],
    [[], false],
  ])('%j fill them to the end: %s', (ratios, says) => expect(fillsRows(ratios)).toBe(says));
  it('have more room from edge to edge', () => {
    expect(fillsRows([1.5, 1.5, 1.5], 'window')).toBe(true);
  });
});
