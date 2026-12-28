import { describe, expect, it } from 'vitest';
import { clean } from './apply.ts';
import { emptyPage } from './empty.ts';
import { fit as check } from './fit.ts';
import type { ElementRecord, Records } from './record.ts';
import { docsOf, filesOf, hidesItem, parts, shown, usersOf } from './shown.ts';
import { random, randomPage } from './testing.ts';
import type { Page, Shows, Thing } from './types.ts';

const board: ElementRecord = {
  key: 'test/board',
  version: 1,
  plug: 1,
  name: 'The board',
  says: 'A board',
  remix: 'all',
  fill: {
    words: { kind: 'text', max: 80 },
    rows: {
      kind: 'list',
      max: 60,
      of: {
        kind: 'group',
        fields: { what: { kind: 'text', max: 80 }, cost: { kind: 'text', max: 24 } },
      },
    },
  },
  look: {},
  starts: [],
  about: ['words', 'rows/*/what', 'rows/*/cost'],
  recipes: [{ as: 'rows', to: 'rows', takes: 'list', map: { what: 'name' } }],
};
const shelf: Records = { get: (is) => (is.startsWith('own/') ? undefined : { ...board, key: is }) };
const link = (hide: string[], rooms: string[] | null = null): { shows: Shows } => ({
  shows: { hide, rooms },
});
const text = (page: Page) => JSON.stringify(page);

const thing = (id: string, is: string, more: Partial<Thing> = {}): Thing => ({
  id,
  band: 'b_one',
  is,
  ver: 1,
  fill: {},
  look: {},
  ...more,
});

function base(): Page {
  return clean({
    ...emptyPage('business', 'Bakery'),
    facts: {
      phone: '+66 PHONE',
      mail: 'MAIL@a.example',
      place: { words: 'STREET', city: 'CITY' },
      loves: ['LOVES'],
      links: [
        { id: 'u_1', to: 'https://one.example', says: 'LINKONE' },
        { id: 'u_2', to: 'https://two.example', says: 'LINKTWO' },
      ],
    },
    lists: [
      {
        id: 'l_bread',
        name: 'LISTNAME',
        items: [
          { id: 'i_rye', name: 'RYE', price: 'RYEPRICE', picture: 'f_aaaaaaaaaaaaaaaa' },
          { id: 'i_roll', name: 'ROLL', price: 'ROLLPRICE', picture: 'f_bbbbbbbbbbbbbbbb' },
        ],
      },
      { id: 'l_never', name: 'NEVERNAME', items: [{ id: 'i_no', name: 'NEVERITEM' }] },
    ],
    rooms: [{ id: 'r_more', word: 'more', name: 'ROOMNAME' }],
    bands: [
      { id: 'b_one', room: '', way: 'one' },
      { id: 'b_two', room: '', way: 'one', title: 'PRICESTITLE' },
      { id: 'b_far', room: 'r_more', way: 'one' },
    ],
    things: [
      thing('t_board000', 'test/board', { fill: { rows: { $from: 'lists/l_bread', as: 'rows' } } }),
      thing('t_facts000', 'own/facts'),
      thing('t_card0000', 'test/card', {
        band: 'b_two',
        fill: {
          rows: { $from: 'lists/l_bread', as: 'rows' },
          words: { $from: 'facts/place/city' },
        },
      }),
      thing('t_links000', 'own/links', { fill: { links: { $from: 'facts/links' } } }),
      thing('t_faraway0', 'own/words', { band: 'b_far', fill: { text: 'FARAWAY' } }),
      thing('t_tofar000', 'own/link', { fill: { says: 'go' }, does: { open: 'r_more' } }),
    ],
  });
}

describe('what a link shows', () => {
  it('is the page without what nothing shows: unused lists, facts and the names of lists', () => {
    const page = shown(base(), link([]));
    for (const word of ['LISTNAME', 'NEVERNAME', 'NEVERITEM', 'LOVES']) {
      expect(text(page)).not.toContain(word);
    }
    for (const word of ['RYE', 'PHONE', 'STREET', 'LINKONE', 'FARAWAY', 'ROOMNAME']) {
      expect(text(page)).toContain(word);
    }
    expect(check(page, shelf).filter((one) => one.stop)).toEqual([]);
  });

  it('keeps a list for the one thing that still shows it, item by item', () => {
    const one = shown(base(), link(['t_board000/i_rye']));
    expect(one.lists).toHaveLength(2);
    expect(one.lists[0]?.items.map((item) => item.name)).toEqual(['ROLL']);
    expect(one.lists[1]?.items.map((item) => item.name)).toEqual(['RYE', 'ROLL']);
    const both = shown(base(), link(['t_board000/i_rye', 't_card0000/i_rye']));
    expect(both.lists).toHaveLength(1);
    expect(text(both)).not.toMatch(/RYE|f_aaaaaaaaaaaaaaaa/);
    expect(filesOf(both)).toEqual(['f_bbbbbbbbbbbbbbbb']);
    const none = shown(base(), link(['t_board000', 'b_two']));
    expect(none.lists).toEqual([]);
    expect(text(none)).not.toMatch(/RYE|ROLL|PRICESTITLE|b_two|t_board000|t_card0000/);
  });

  it('keeps only the part of a fact that is shown', () => {
    const page = shown(base(), link(['t_facts000']));
    expect(text(page)).not.toMatch(/PHONE|MAIL|STREET/);
    expect(text(page)).toContain('CITY');
    const noPhone = shown(base(), link(['t_facts000/phone']));
    expect(text(noPhone)).not.toContain('PHONE');
    expect(noPhone.facts.mail).toBe('MAIL@a.example');
    expect(text(shown(base(), link(['facts/place', 'facts/phone'])))).not.toMatch(
      /PHONE|STREET|CITY/,
    );
    const oneLink = shown(base(), link(['t_links000/u_1']));
    expect(text(oneLink)).not.toMatch(/LINKONE|one\.example/);
    expect(text(oneLink)).toContain('LINKTWO');
  });

  it('takes out a room with everything in it, and whatever led there', () => {
    for (const how of [link([], []), link(['r_more']), link(['b_far']), link(['t_faraway0'])]) {
      const page = shown(base(), how);
      expect(text(page)).not.toMatch(/FARAWAY|ROOMNAME|r_more|b_far/);
      expect(page.things.some((one) => one.id === 't_tofar000')).toBe(true);
    }
  });

  it('with the shelf pours every list, so what an element does not use never leaves', () => {
    const page = shown(base(), link(['t_board000/i_rye']), shelf);
    expect(page.lists).toEqual([]);
    expect(page.things[0]?.fill).toEqual({ rows: [{ id: 'i_roll', what: 'ROLL' }] });
    expect(text(page)).not.toContain('PRICE"');
    expect(text(page)).not.toMatch(/RYEPRICE|ROLLPRICE/);
  });

  it('knows what can be switched off, and who uses a list', () => {
    expect(parts(base())).toEqual(
      expect.arrayContaining([
        'r_more',
        'b_two',
        't_board000',
        't_board000/i_rye',
        't_facts000/phone',
        't_links000/u_2',
      ]),
    );
    expect(parts(base())).not.toContain('t_facts000/hours');
    expect(usersOf(base(), 'l_bread')).toEqual(['t_board000', 't_card0000']);
    expect(hidesItem(link(['t_met00000/m_1']), 't_met00000', 'm_1')).toBe(true);
    expect(docsOf({ x: 'd_aaaaaaaaaaaaaaaa' } as unknown as Page)).toEqual(['d_aaaaaaaaaaaaaaaa']);
  });
});

/**
 * Every text on a random page is a word of its own. What a link should show is worked out here a second time, the slow way: a word is
 * allowed only if a thing, a band or a room that is on holds it. Then the answer is searched for every other word and file.
 */
describe('300 random pages through random links', () => {
  it('never hold a word, a file or an id that is switched off', () => {
    const r = random(42);
    let hidden = 0;
    let visible = 0;
    for (let i = 0; i < 300; i++) {
      const words: string[] = [];
      const page = randomPage(r, (what) => {
        const word = `${what}${r.id('q', 9)}`;
        words.push(word);
        return word;
      });
      const everything = parts(page);
      const hide = everything.filter(() => r.chance(0.3));
      const rooms = r.chance(0.5)
        ? null
        : page.rooms.map((one) => one.id).filter(() => r.chance(0.5));
      const answer = shown(page, link(hide, rooms), r.chance(0.5) ? shelf : undefined);
      const said = text(answer);

      const allowed = text(byHand(page, new Set(hide), rooms) as Page);
      const ids = [...page.things, ...page.bands, ...page.rooms].map((one) => one.id);
      for (const secret of [...words, ...filesOf(page), ...ids]) {
        if (!allowed.includes(secret)) {
          hidden++;
          expect(said.includes(secret), `${secret} in page ${i}`).toBe(false);
        }
      }
      for (const one of answer.things) {
        const { text: says } = (one.fill ?? {}) as { text?: string };
        if (says !== undefined) {
          visible++;
          expect(allowed).toContain(says);
        }
      }
      expect(text(clean(answer))).toBe(said);
    }
    expect(hidden).toBeGreaterThan(3_000);
    expect(visible).toBeGreaterThan(500);
  });
});

function byHand(page: Page, hide: Set<string>, rooms: string[] | null): unknown {
  const isOn = (one: { id: string; hidden?: true }) => !hide.has(one.id) && !one.hidden;
  const bandsOn = page.bands.filter(
    (band) =>
      isOn(band) &&
      (band.room === '' || ((rooms?.includes(band.room) ?? true) && !hide.has(band.room))),
  );
  const things = page.things.filter(
    (one) => isOn(one) && bandsOn.some((band) => band.id === one.band),
  );
  const bands = bandsOn.filter(
    (band) =>
      things.some((one) => one.band === band.id) ||
      !page.things.some((one) => one.band === band.id),
  );
  const isRoomOn = (id: string) =>
    !hide.has(id) &&
    (rooms?.includes(id) ?? true) &&
    (bands.some((band) => band.room === id) || !page.bands.some((band) => band.room === id));
  const held: unknown[] = [];
  for (const one of things) {
    const off = (id: string) => hide.has(`${one.id}/${id}`);
    const { fill, does, ...rest } = one;
    const { rows, own, ...others } = fill as {
      rows?: { $from: string };
      own?: { id: string }[];
    };
    held.push(
      rest,
      others,
      own?.filter((item) => !off(item.id)),
    );
    if (does?.open && isRoomOn(does.open)) held.push(does);
    const from = rows?.$from ?? '';
    if (from.startsWith('lists/')) {
      const list = page.lists.find((other) => `lists/${other.id}` === from);
      held.push(list?.items.filter((item) => !off(item.id)));
    }
    if (from === 'facts/phone') held.push(page.facts.phone);
    if (from === 'facts/place/city') held.push(page.facts.place?.city);
    if (from === 'facts/links') held.push(page.facts.links?.filter((item) => !off(item.id)));
    if (one.is === 'own/facts') {
      for (const fact of ['hours', 'place', 'phone', 'mail'] as const) {
        if (!off(fact)) held.push(page.facts[fact]);
      }
    }
  }
  return {
    head: [page.name, page.line, page.look],
    held,
    bands: bands.map(({ room, ...band }) => band),
    rooms: page.rooms.filter((room) => isRoomOn(room.id)),
  };
}
