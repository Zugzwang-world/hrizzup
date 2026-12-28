import type { Page, Thing } from '@hrizzup/page';
import { apply, thingsOf } from '@hrizzup/page';
import { describe, expect, it } from 'vitest';
import { copy, copyBand, lie, make, nudge, put, stack, takeOff, toRoom } from './acts.ts';
import { trim } from './draw.tsx';
import { fromText } from './incoming.ts';
import { asLink, asRead, leadsTo } from './links.ts';
import { comesDown, grown, placeLoose } from './loose.ts';
import { addressFor } from './publish/address.tsx';
import { readRow, readRows } from './rows.ts';
import { alsoIn, sourceOf } from './source.ts';
import { type MeasuredBand, spotAt } from './spots.ts';

const thing = (id: string, band: string, more: Partial<Thing> = {}): Thing => ({
  id,
  band,
  is: 'own/words',
  ver: 1,
  fill: { text: id },
  look: {},
  ...more,
});
const page = (more: Partial<Page>): Page =>
  ({ bands: [], things: [], rooms: [], lists: [], facts: {}, name: 'Rail', ...more }) as Page;

describe('where it would land', () => {
  const box = (x: number, y: number, w: number, h: number) => ({ x, y, w, h });
  const bands: MeasuredBand[] = [
    {
      id: 'b1',
      way: 'one',
      box: box(0, 0, 390, 400),
      things: [
        { id: 'a', box: box(16, 40, 358, 100) },
        { id: 'b', box: box(16, 160, 358, 200) },
      ],
    },
    {
      id: 'b2',
      way: 'free',
      box: box(0, 400, 390, 300),
      things: [{ id: 'c', box: box(20, 450, 80, 80) }],
    },
    { id: 'b3', way: 'one', box: box(0, 700, 390, 100), things: [] },
  ];
  const where = (x: number, y: number) => spotAt(bands, '', x, y)?.where;

  it('says before or after what lies under the finger', () => {
    expect(where(195, 60)).toEqual({ band: 'b1', after: null });
    expect(where(195, 130)).toEqual({ band: 'b1', after: 'a' });
    expect(where(195, 340)).toEqual({ band: 'b1', after: 'b' });
  });
  it('says beside at the outer edge', () => {
    expect(where(30, 250)).toEqual({ beside: 'b', on: 'left' });
    expect(where(365, 250)).toEqual({ beside: 'b', on: 'right' });
  });
  it('says a part of its own in the air between two parts, above all and below all', () => {
    expect(where(195, 395)).toEqual({ below: 'b1', room: '' });
    expect(where(195, 5)).toEqual({ below: null, room: '' });
    expect(where(195, 900)).toEqual({ below: 'b3', room: '' });
  });
  it('says on top of all others in a loose part, and first in an empty one', () => {
    expect(where(200, 500)).toEqual({ band: 'b2', after: 'c' });
    expect(where(200, 750)).toEqual({ band: 'b3', after: null });
  });
  it('knows nothing on an empty page', () => {
    expect(spotAt([], '', 10, 10)).toBeNull();
  });
});

describe('ten pasted lines', () => {
  it.each([
    ['Rye, heavy .... 4,80 €', { name: 'Rye, heavy', price: '4,80 €' }],
    ['Flat white\t3.50', { name: 'Flat white', price: '3.50' }],
    ['- Cinnamon bun $4', { name: 'Cinnamon bun', price: '$4' }],
    ['3. Cortado 2.80', { name: 'Cortado', price: '2.80' }],
    ['Pad thai – 120฿', { name: 'Pad thai', price: '120฿' }],
    ['Flat 12', { name: 'Flat 12' }],
    ['Open since 1974', { name: 'Open since 1974' }],
    ['€5', { name: '€5' }],
  ])('%s', (line, row) => {
    expect(readRow(line)).toEqual(row);
  });
  it('leaves empty lines out', () => {
    expect(readRows('One\n\n  \nTwo').map((row) => row.name)).toEqual(['One', 'Two']);
  });
});

describe('an address as somebody types it', () => {
  it.each([
    ['example.com', 'https://example.com/'],
    ['http://example.com/a', 'https://example.com/a'],
    ['me@example.com', 'mailto:me@example.com'],
    ['+31 (0)6 1234-5678', 'tel:+310612345678'],
    ['', ''],
    ['just words', null],
    ['javascript:alert(1)', null],
    ['data:text/html,x', null],
  ])('%s', (typed, to) => {
    expect(asLink(typed)).toBe(to);
  });
});

it('lets a button follow the page’s own number and mail address, and no other', () => {
  const facts = { phone: '+31 (0)6 1234-5678', mail: 'me@example.com' };
  const kept = (text: string) => leadsTo(asLink(text) ?? '', facts);
  expect(kept('+310612345678')).toEqual({ $from: 'facts/phone', as: 'link' });
  expect(kept('me@example.com')).toEqual({ $from: 'facts/mail', as: 'link' });
  expect(kept('+31 6 999 999')).toBe('tel:+316999999');
  expect(leadsTo('mailto:me@example.com', {})).toBe('mailto:me@example.com');
  expect(leadsTo('', facts)).toBe('');
  expect(['tel:+316999999', 'mailto:me@example.com', 'https://example.com/'].map(asRead)).toEqual([
    '+316999999',
    'me@example.com',
    'https://example.com/',
  ]);
});

describe('what somebody pastes', () => {
  const sort = (text: string) => fromText(text)?.thing.is;
  it('finds the right thing for it', () => {
    expect(sort('https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC')).toBe('own/player');
    expect(sort('https://example.com/shop')).toBe('own/link');
    expect(sort('Bread 3.50\nMilk 2.10\nEggs 4.00')).toBe('own/list');
    expect(sort('One line of my own.')).toBe('own/words');
    expect(sort('First.\n\nSecond, a new thought.\n\nThird.')).toBe('own/words');
    expect(fromText('  \n ')).toBeNull();
  });
  it('keeps the lines as a list of the person, which the thing only shows', () => {
    const made = fromText('Bread 3.50\nMilk 2.10\nEggs 4.00');
    const op = made?.first[0] as unknown as { in: string; one: { id: string; items: unknown[] } };
    expect(op.in).toBe('lists');
    expect(op.one.items).toHaveLength(3);
    expect(made?.thing.fill).toMatchObject({ items: { $from: `lists/${op.one.id}`, as: 'own' } });
  });
});

describe('where a value lives', () => {
  const one = page({
    lists: [{ id: 'l1', name: 'Rail', items: [{ id: 'i1', name: 'Coat', price: '40' }] }],
    things: [
      thing('t1', 'b', { is: 'own/list', fill: { items: { $from: 'lists/l1', as: 'own' } } }),
      thing('t2', 'b', { fill: { text: { $from: 'name' } } }),
      thing('t3', 'b', { fill: { text: 'mine', 'a/b': 'x' } }),
    ],
  } as unknown as Partial<Page>);
  const at = (id: number, field: string) => sourceOf(one, one.things[id] as Thing, field);
  it('follows a list to its item, and the name to the page', () => {
    expect(at(0, 'fill/items/i1/name')).toMatchObject({
      at: 'lists/l1/items/i1/name',
      value: 'Coat',
    });
    expect(at(1, 'fill/text')).toMatchObject({ at: 'name', value: 'Rail', from: 'name' });
  });
  it('writes on the thing itself otherwise', () => {
    expect(at(2, 'fill/text')).toEqual({ at: 'things/t3/fill/text', value: 'mine' });
  });
  it('knows who else shows it', () => {
    const more = page({
      ...one,
      things: [...one.things, { ...(one.things[0] as Thing), id: 't9' }],
    });
    expect(alsoIn(more, 'lists/l1', 't1').map((it) => it.id)).toEqual(['t9']);
  });
});

describe('what the words under a thing do', () => {
  const one = page({
    rooms: [{ id: 'r1', word: 'shop', name: 'Shop' }],
    bands: [
      { id: 'b1', room: '', way: 'one' },
      { id: 'b2', room: '', way: 'free' },
      { id: 'b3', room: 'r1', way: 'one' },
    ],
    things: [
      thing('t1', 'b1'),
      thing('t2', 'b2', { at: { phone: { x: 0, y: 0, w: 100, h: 100, r: 0 } } }),
      thing('t3', 'b2', { at: { phone: { x: 9, y: 9, w: 100, h: 100, r: 0 } } }),
      thing('t4', 'b3'),
    ],
  } as unknown as Partial<Page>);
  const went = (ops: Parameters<typeof apply>[1]) => {
    const { page: to, left } = apply(one, ops);
    expect(left).toEqual([]);
    return to;
  };
  const inBand = (to: Page, id: string) => thingsOf(to, id).map((it) => it.id);

  it('takes a thing off with its empty part, but keeps a loose part', () => {
    expect(went(takeOff(one, 't1').ops).bands.map((it) => it.id)).toEqual(['b2', 'b3']);
    expect(went(takeOff(one, 't2').ops).bands).toHaveLength(3);
  });
  it('lays a loose thing in front or behind', () => {
    expect(inBand(went(stack(one, 't2', 'front').ops), 'b2')).toEqual(['t3', 't2']);
    expect(inBand(went(stack(one, 't3', 'behind').ops), 'b2')).toEqual(['t3', 't2']);
  });
  it('copies a thing beside itself, and a whole part with new names for all', () => {
    const act = copy(one, 't2');
    const made = went(act.ops).things.find((it) => it.id === act.id);
    expect(made?.at?.phone).toMatchObject({ x: 14, y: 18 });
    const whole = copyBand(one, 'b2');
    const to = went(whole.ops);
    expect(thingsOf(to, whole.id as string)).toHaveLength(2);
    expect(new Set(to.things.map((it) => it.id)).size).toBe(to.things.length);
  });
  it('sends a thing to a further page', () => {
    const to = went(toRoom(one, 't1', 'r1').ops);
    const where = to.bands.find((it) => it.id === to.things.find((x) => x.id === 't1')?.band);
    expect(where?.room).toBe('r1');
  });
  it('turns a loose part back into rows without leaving places behind', () => {
    const to = went(lie(one, 'b2', 'grid').ops);
    expect(thingsOf(to, 'b2').every((it) => it.at === undefined)).toBe(true);
  });
  it('moves with the keys over the edge of a part', () => {
    const to = went(nudge(one, one.things[0] as Thing, 1).ops);
    expect(to.things.find((it) => it.id === 't1')?.band).toBe('b2');
  });
  it('puts new things where it is told', () => {
    const made = make('own/words', { text: 'New' });
    expect(inBand(went(put(one, made, { band: 'b1', after: null }).ops), 'b1')).toEqual([
      made.id,
      't1',
    ]);
  });
  it('lays what was touched last on top of the others', () => {
    const box = { x: 380, y: 10, w: 100, h: 100, r: 0 };
    const act = placeLoose(one, one.things[1] as Thing, 'phone', box, 'Moved it');
    const to = went(act.ops);
    expect(inBand(to, 'b2')).toEqual(['t3', 't2']);
    expect(to.things.find((it) => it.id === 't2')?.at?.phone.x).toBe(290);
  });
});

describe('loose things', () => {
  it('grow and turn about their middle, and stand straight when nearly straight', () => {
    const box = { x: 100, y: 100, w: 100, h: 50, r: 0 };
    expect(grown(box, 2, 10, 'phone')).toEqual({ x: 50, y: 75, w: 200, h: 100, r: 10 });
    expect(grown(box, 1, 2, 'phone').r).toBe(0);
    expect(grown(box, 100, 0, 'phone').w).toBeLessThanOrEqual(390);
    expect(grown({ ...box, r: 170 }, 1, 20, 'phone').r).toBe(-170);
  });
  it('come down where they were let go, on a phone and on a laptop', () => {
    const at = comesDown(
      { left: 0, top: 0, by: 1, side: 'phone' },
      { left: 50, top: 60, width: 100, height: 80 },
    );
    expect(at).toEqual({ phone: { x: 50, y: 60, w: 100, h: 80, r: 0 } });
    const wide = comesDown(
      { left: 0, top: 0, by: 1, side: 'wide' },
      { left: 600, top: 100, width: 300, height: 200 },
    );
    expect(wide.wide).toMatchObject({ x: 600, y: 100, w: 300, h: 200 });
    expect(wide.phone.x + wide.phone.w).toBeLessThanOrEqual(390);
  });
});

it('offers an address made from a name', () => {
  expect(addressFor('Où on mange!')).toBe('ou_on_mange');
  expect(addressFor('  Straße & Töne  ')).toBe('stra_e_tone');
  expect(addressFor('Anna-Lena Böhm-Vandenberghe, potter')).toBe('anna_lena_bohm_vandenberghe_po');
  expect(addressFor('東京')).toBe('');
  expect(addressFor('Jo')).toBe('');
});

it('keeps a drawing without the empty sheet round it', () => {
  const { lines, high } = trim([
    { id: 'i', pen: 'fine', colour: 2, path: '10 300 20 400' },
    { id: 'j', pen: 'fine', colour: 2, path: '10 500 20 350' },
  ]);
  expect(lines[0]?.path).toBe('10 24 20 124');
  expect(high).toBe(248);
});
