import { describe, expect, it } from 'vitest';
import { apply, clean } from './apply.ts';
import { become } from './become.ts';
import { emptyPage } from './empty.ts';
import { textOf } from './json.ts';
import { valueAt } from './path.ts';
import { random, randomOp, randomPage } from './testing.ts';
import type { Op, Page, Thing } from './types.ts';

const thing = (id: string, more: Partial<Thing> = {}): Thing => ({
  id,
  band: 'b_one',
  is: 'own/words',
  ver: 1,
  fill: { words: id },
  look: {},
  ...more,
});

function base(): Page {
  return clean({
    ...emptyPage('person', 'Mali'),
    rooms: [{ id: 'r_one', word: 'more', name: 'More' }],
    bands: [
      { id: 'b_one', room: '', way: 'one' },
      { id: 'b_two', room: 'r_one', way: 'free' },
      { id: 'b_three', room: '', way: 'grid' },
    ],
    things: [
      thing('t_aaaaaaaa'),
      thing('t_bbbbbbbb', { band: 'b_two' }),
      thing('t_cccccccc'),
      thing('t_dddddddd', { band: 'b_two', at: { phone: { x: 10, y: 10, w: 100, h: 50, r: 0 } } }),
    ],
    lists: [{ id: 'l_one', name: 'Breads', items: [{ id: 'i_1', name: 'Rye', price: '80' }] }],
  });
}

/** Applies, checks that taking it back gives the same text, and answers what `apply` answered. */
function tried(page: Page, ops: Op[]) {
  const before = JSON.stringify(page);
  const done = apply(page, ops);
  expect(JSON.stringify(page), 'the page it was given').toBe(before);
  expect(JSON.stringify(apply(done.page, done.back).page), 'taken back').toBe(before);
  expect(JSON.stringify(done.page), 'keys in order').toBe(textOf(done.page));
  return done;
}

const order = (page: Page) => page.things.map((one) => one.id.slice(2, 3)).join('');

describe('10,000 random changes', () => {
  it('taken back, leave every page the same to the letter', () => {
    const r = random(20261228);
    // Only what really changed something counts; the changes left out are tried on top.
    let done = 0;
    while (done < 10_000) {
      const start = randomPage(r);
      const text = JSON.stringify(start);
      let page = start;
      const back: Op[][] = [];
      for (let i = 0; i < 50; i++) {
        const op = randomOp(r, page);
        const before = JSON.stringify(page);
        const next = apply(page, [op]);
        expect(JSON.stringify(apply(next.page, next.back).page), JSON.stringify(op)).toBe(before);
        if (next.left.length === 0) done++;
        page = next.page;
        back.push(next.back);
      }
      expect(JSON.stringify(apply(page, back.reverse().flat()).page)).toBe(text);
    }
  }, 60_000);

  it('give the same text from one step of many ops as from many steps of one', () => {
    const r = random(7);
    for (let i = 0; i < 100; i++) {
      const start = randomPage(r);
      const ops: Op[] = [];
      let page = start;
      for (let k = 0; k < 20; k++) {
        const op = randomOp(r, page);
        ops.push(op);
        page = apply(page, [op]).page;
      }
      const once = tried(start, ops);
      expect(JSON.stringify(once.page)).toBe(JSON.stringify(page));
    }
  });
});

describe('becoming another page', () => {
  it('works between any two pages, and back', () => {
    const r = random(3);
    for (let i = 0; i < 200; i++) {
      const [from, to] = [randomPage(r), randomPage(r)];
      const { page, left } = tried(from, become(from, to));
      expect(left).toEqual([]);
      expect(JSON.stringify(page)).toBe(JSON.stringify(to));
      expect(become(to, to)).toEqual([]);
    }
  });
});

describe('apply', () => {
  it('sets, cuts and says what was gone', () => {
    const { page, left } = tried(base(), [
      { do: 'set', at: 'things/t_aaaaaaaa/fill/words', to: 'Bread' },
      { do: 'set', at: 'lists/l_one/items/i_1/price', to: '90' },
      { do: 'cut', at: 'things/t_zzzzzzzz/fill/words' },
      { do: 'set', at: 'look/colours/3', to: '#ff0000' },
    ]);
    expect(valueAt(page, 'things/t_aaaaaaaa/fill/words')).toBe('Bread');
    expect(page.lists[0]?.items[0]?.price).toBe('90');
    expect(page.look.colours[3]).toBe('#ff0000');
    expect(left).toEqual([{ do: 'cut', at: 'things/t_zzzzzzzz/fill/words' }]);
  });

  it('adds first, last and after, and moves', () => {
    const add = (id: string, after?: string | null): Op => ({
      do: 'add',
      in: 'things',
      one: thing(id) as never,
      ...(after === undefined ? {} : { after }),
    });
    expect(order(tried(base(), [add('t_xxxxxxxx')]).page)).toBe('abcdx');
    expect(order(tried(base(), [add('t_xxxxxxxx', null)]).page)).toBe('xabcd');
    expect(order(tried(base(), [add('t_xxxxxxxx', 't_bbbbbbbb')]).page)).toBe('abxcd');
    expect(order(tried(base(), [add('t_xxxxxxxx', 't_gonegone')]).page)).toBe('abcdx');
    const move = (id: string, after: string | null): Op => ({
      do: 'move',
      in: 'things',
      id,
      after,
    });
    expect(order(tried(base(), [move('t_cccccccc', null)]).page)).toBe('cabd');
    expect(order(tried(base(), [move('t_aaaaaaaa', 't_cccccccc')]).page)).toBe('bcad');
    expect(tried(base(), [move('t_aaaaaaaa', 't_gonegone')]).left).toHaveLength(1);
  });

  it('takes a band away with its things, and a room with its bands', () => {
    const band = tried(base(), [{ do: 'drop', in: 'bands', id: 'b_one' }]);
    expect(order(band.page)).toBe('bd');
    const room = tried(base(), [{ do: 'cut', at: 'rooms/r_one' }]);
    expect(room.page.bands.map((one) => one.id)).toEqual(['b_one', 'b_three']);
    expect(order(room.page)).toBe('ac');
  });

  it('leaves out a thing for a band that is gone, and a second one with the same id', () => {
    const add: Op = {
      do: 'add',
      in: 'things',
      one: thing('t_xxxxxxxx', { band: 'b_no' }) as never,
    };
    expect(tried(base(), [add]).left).toEqual([add]);
    const again: Op = { do: 'add', in: 'things', one: thing('t_aaaaaaaa') as never };
    expect(tried(base(), [again]).left).toEqual([again]);
    const to: Op = { do: 'set', at: 'things/t_aaaaaaaa/band', to: 'b_no' };
    expect(tried(base(), [to]).left).toEqual([to]);
  });

  it('never changes an id, and never reaches a prototype', () => {
    const bad: Op[] = [
      { do: 'set', at: 'things/t_aaaaaaaa/id', to: 't_xxxxxxxx' },
      { do: 'set', at: 'things/t_aaaaaaaa', to: { id: 't_xxxxxxxx', band: 'b_one' } },
      { do: 'cut', at: 'things/t_aaaaaaaa/id' },
      { do: 'set', at: '__proto__/dirty', to: true },
      { do: 'set', at: 'things/t_aaaaaaaa/fill/__proto__/dirty', to: true },
      { do: 'set', at: 'constructor/prototype/dirty', to: true },
      { do: 'set', at: 'v', to: 3 },
      { do: 'add', in: 'things/t_aaaaaaaa/fill/constructor/x', one: { id: 'a' } },
    ];
    expect(tried(base(), bad).left).toEqual(bad);
    expect(({} as { dirty?: boolean }).dirty).toBeUndefined();
  });

  it('pushes a box that would leave the sheet back in, and brings back all of what it was', () => {
    const { page } = tried(base(), [{ do: 'set', at: 'things/t_dddddddd/at/phone/x', to: 800 }]);
    expect(page.things[3]?.at?.phone).toEqual({ x: 290, y: 10, w: 100, h: 50, r: 0 });
    const turned = tried(base(), [
      { do: 'set', at: 'things/t_dddddddd/at/phone', to: { x: -300, y: 0, w: 900, h: 40, r: 30 } },
    ]);
    const box = turned.page.things[3]?.at?.phone;
    expect(box?.w).toBeLessThan(460);
    expect(JSON.stringify(clean(turned.page))).toBe(JSON.stringify(turned.page));
  });

  it('makes a list, or a part of a thing, that was not there, and takes it away with its last', () => {
    const link = { id: 'u_1', to: 'https://a.example', says: 'A' };
    const { page, back } = tried(base(), [{ do: 'add', in: 'facts/links', one: link }]);
    expect(page.facts.links).toEqual([link]);
    // Somebody else adds a second one: taking back the first leaves theirs alone.
    const other = { id: 'u_2', to: 'https://b.example', says: 'B' };
    const both = apply(page, [{ do: 'add', in: 'facts/links', one: other }]).page;
    expect(apply(both, back).page.facts.links).toEqual([other]);

    const night = tried(base(), [{ do: 'set', at: 'things/t_aaaaaaaa/tone/night', to: 30 }]);
    const loud = apply(night.page, [{ do: 'set', at: 'things/t_aaaaaaaa/tone/loud', to: 9 }]).page;
    expect(apply(loud, night.back).page.things[0]?.tone).toEqual({ loud: 9 });
  });

  it('gives the same text whatever order the keys came in', () => {
    const page = base();
    const turned = JSON.parse(JSON.stringify(page), (_, value) =>
      value && typeof value === 'object' && !Array.isArray(value)
        ? Object.fromEntries(Object.entries(value).reverse())
        : value,
    );
    expect(JSON.stringify(turned)).not.toBe(JSON.stringify(page));
    expect(JSON.stringify(clean(turned))).toBe(JSON.stringify(page));
  });
});
