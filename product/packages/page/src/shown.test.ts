import { describe, expect, it } from 'vitest';
import { clean } from './apply.ts';
import { emptyPage } from './empty.ts';
import { fit as check } from './fit.ts';
import { isOn, keysOf, PRICES, REACH, type Switches } from './place/on.ts';
import type { ElementRecord, Records } from './record.ts';
import { docsOf, filesOf, shown, usersOf } from './shown.ts';
import { random, randomPage } from './testing.ts';
import type { Json, Page, Thing } from './types.ts';

const board: ElementRecord = {
  key: 'test/board',
  version: 1,
  plug: 1,
  name: 'The board',
  says: 'A board',
  remix: 'all',
  fill: {
    words: { kind: 'text', max: 80 },
    text: { kind: 'text', max: 80 },
    plain: { kind: 'list', max: 9, of: { kind: 'text', max: 80 } },
    own: {
      kind: 'list',
      max: 9,
      of: {
        kind: 'group',
        fields: { name: { kind: 'text', max: 80 }, picture: { kind: 'file', of: 'picture' } },
      },
    },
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
  recipes: [{ as: 'rows', to: 'rows', takes: 'list', map: { what: 'name', cost: 'price' } }],
};
const shelf: Records = { get: (is) => (is.startsWith('own/') ? undefined : { ...board, key: is }) };
/** The main link, without what is named here, and a private one with nothing but what is named. */
const without = (...hide: string[]): Switches => ({ show: [], hide, news: 'show' });
const only = (...show: string[]): Switches => ({ show, hide: [], news: 'hide' });
const text = (page: Page) => JSON.stringify(page);
const seen = (link: Switches, page = base()) => shown(page, link, shelf);
const idsOf = (page: Page) => page.things.map((one) => one.id);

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
      phone: '+66 81 PHONE',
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
      thing('t_tofar000', 'own/words', { fill: { text: 'go' }, does: { open: 'r_more' } }),
      thing('t_call0000', 'own/link', {
        fill: { says: 'CALLME', to: { $from: 'facts/phone', as: 'link' } },
        from: { page: 'p_theirs', by: 'MAKER' },
      }),
      thing('t_mine0000', 'test/board', {
        band: 'b_two',
        fill: {
          words: 'BYHAND',
          rows: [
            { id: 'w_1', what: 'INNERONE', cost: 'HANDPRICE' },
            { id: 'w_2', what: 'INNERTWO' },
          ],
        },
      }),
      thing('t_write000', 'own/links', {
        band: 'b_two',
        fill: {
          links: [
            { id: 'w_3', to: 'mailto:typed@a.example', says: 'WRITETOME' },
            { id: 'w_4', to: 'https://wa.me/66812345678', says: 'CHATWITHME' },
            { id: 'w_5', to: 'https://three.example', says: 'LINKTHREE' },
          ],
        },
      }),
    ],
  });
}

describe('what a link shows', () => {
  it('is the page without the notes of its owner: lists and their names, facts nobody shows', () => {
    const page = seen(without());
    for (const word of ['LISTNAME', 'NEVERNAME', 'NEVERITEM', 'LOVES', '$from']) {
      expect(text(page)).not.toContain(word);
    }
    for (const word of [
      'RYE',
      'RYEPRICE',
      '+66 81 PHONE',
      'STREET',
      'LINKONE',
      'FARAWAY',
      'ROOMNAME',
    ]) {
      expect(text(page)).toContain(word);
    }
    expect(page.lists).toEqual([]);
    expect(check(page, shelf).filter((one) => one.stop)).toEqual([]);
  });

  it('takes an item out of everything it stands in with one switch, picture and price too', () => {
    const page = seen(without('l_bread/i_rye'));
    expect(text(page)).not.toMatch(/RYE|f_aaaaaaaaaaaaaaaa/);
    expect(page.things.find((one) => one.id === 't_board000')?.fill).toEqual({
      rows: [{ id: 'i_roll', what: 'ROLL', cost: 'ROLLPRICE' }],
    });
    expect(text(seen(without('l_bread/i_rye', 'l_bread/i_roll')))).not.toMatch(/t_board000|ROLL/);
  });

  it('leaves the others to an element that takes only so many', () => {
    const page = base();
    page.things = [thing('t_top00000', 'test/top', { fill: page.things[0]?.fill ?? {} })];
    const [recipe] = board.recipes ?? [];
    if (!recipe) throw new Error('no recipe');
    const top: Records = { get: () => ({ ...board, recipes: [{ ...recipe, most: 1 }] }) };
    expect(text(shown(page, without(), top))).toContain('RYE');
    const next = shown(page, without('l_bread/i_rye'), top);
    expect(next.things[0]?.fill).toEqual({
      rows: [{ id: 'i_roll', what: 'ROLL', cost: 'ROLLPRICE' }],
    });
  });

  it('takes a number from everywhere, and the button that called it', () => {
    const page = seen(without('facts/phone'));
    expect(text(page)).not.toMatch(/PHONE|CALLME|tel:/);
    expect(text(seen(without()))).toContain('tel:+6681');
    expect(page.facts.mail).toBe('MAIL@a.example');
    expect(text(seen(without('facts/place')))).not.toMatch(/STREET|CITY/);
    // No fact is left for them: nothing stands where they stood.
    expect(idsOf(seen(without('facts/place', 'facts/phone', 'facts/mail')))).not.toContain(
      't_facts000',
    );
  });

  it('hides whatever reaches somebody with one word, typed links among it', () => {
    const page = seen(without(REACH));
    expect(text(page)).not.toMatch(/PHONE|MAIL@|STREET|typed@|WRITETOME|wa\.me|CHATWITHME/);
    expect(text(page)).toContain('LINKTHREE');
  });

  it('hides every price with one word, also one typed into an element', () => {
    const page = seen(without(PRICES));
    expect(text(page)).not.toMatch(/RYEPRICE|ROLLPRICE|HANDPRICE/);
    for (const word of ['RYE', 'ROLL', 'INNERONE', 'PRICESTITLE'])
      expect(text(page)).toContain(word);
  });

  it('takes a number, a mail and a street that are off out of every text they were typed into', () => {
    const page = base();
    page.facts.phone = '+66 81 234 5678';
    page.line = 'Ring 081-234-5678, or not';
    page.bands[1] = { id: 'b_two', room: '', way: 'one', title: 'Write to mail@A.example' };
    page.facts.place = { words: '12 Canal Road', city: 'CITY' };
    const words = (id: string, text: string, more: Partial<Thing> = {}) =>
      thing(id, 'own/words', { fill: { text }, ...more });
    page.things = [
      words('t_typed000', 'We are at 12 canal road.\n\nCall (+66) 81 234 5678!'),
      words('t_other000', 'Or my sister: 089 999 7777, sister@b.example', {
        does: { open: 'https://wa.me/66812345678' },
      }),
      words('t_chat0000', 'Chat https://t.me/+66899997777 now, room 2027'),
      thing('t_link0000', 'own/link', { fill: { says: 'MINE', to: 'tel:+66812345678' } }),
      words('t_onlythis', '0812345678'),
      words('t_band0000', 'x', { band: 'b_two' }),
    ];
    const isOff = (...keys: string[]) => {
      const out = seen(without(...keys), page);
      const at = (id: string) => (out.things.find((one) => one.id === id)?.fill as Text)?.text;
      return { out, at };
    };
    type Text = { text?: string } | undefined;

    const phone = isOff('facts/phone');
    expect(text(phone.out)).not.toMatch(/234|MINE|wa\.me|t_onlythis/);
    expect(phone.at('t_typed000')).toBe('We are at 12 canal road.\n\nCall!');
    expect(phone.at('t_other000')).toContain('089 999 7777');
    expect(phone.out.line).toBe('Ring, or not');
    expect(phone.at('t_chat0000')).toContain('t.me');

    const mail = isOff('facts/mail');
    expect(mail.out.bands.map((one) => one.title)).toContain('Write to');
    expect(mail.at('t_other000')).toContain('sister@b.example');

    expect(isOff('facts/place').at('t_typed000')).toMatch(/^We are at\.\n/);

    const all = isOff(REACH);
    expect(text(all.out)).not.toMatch(/234|999|sister@|t\.me|canal|mail@/i);
    expect(all.at('t_chat0000')).toBe('Chat now, room 2027');
    // Nothing is touched while nothing is off.
    expect(isOff().at('t_typed000')).toBe('We are at 12 canal road.\n\nCall (+66) 81 234 5678!');
  });

  it('takes a number out of a further page: its name, and the address made from it', () => {
    const page = base();
    page.facts.phone = '+66 81 234 5678';
    page.rooms = [
      { id: 'r_one00000', word: 'call-081-234-5678', name: 'Call 081 234 5678' },
      { id: 'r_two00000', word: 'page-081-234-5678', name: '081 234 5678' },
      { id: 'r_three000', word: 'call', name: 'Call' },
    ];
    const rooms = (...keys: string[]) =>
      seen(without(...keys), page).rooms.map(({ word, name }) => [word, name]);
    expect(rooms('facts/phone')).toEqual([
      ['call-2', 'Call'],
      ['page-3', 'Page 3'],
      ['call', 'Call'],
    ]);
    expect(rooms()).toEqual(page.rooms.map(({ word, name }) => [word, name]));
  });

  it('holds what is poured to the field it is poured into', () => {
    const page = base();
    page.things = [
      thing('t_place000', 'own/words', { fill: { text: { $from: 'facts/place' } } }),
      thing('t_raw00000', 'test/board', {
        fill: { rows: { $from: 'lists/l_bread' }, own: { $from: 'lists/l_bread' }, words: 'WORDS' },
      }),
      thing('t_wrong000', 'test/board', {
        fill: { words: { $from: 'facts/place' }, plain: { $from: 'facts/place' }, text: 'TEXT' },
      }),
    ];
    const [rye] = page.lists[0]?.items ?? [];
    if (rye) Object.assign(rye, { note: 'NOTE', when: '2027-01-05', count: 3 });
    const things = seen(without(), page).things;
    expect(things.map((one) => [one.id, Object.keys(one.fill as object).sort()])).toEqual([
      ['t_raw00000', ['own', 'rows', 'words']],
      ['t_wrong000', ['text']],
    ]);
    expect(JSON.stringify(things)).not.toMatch(/CITY|COUNTRY|STREET|NOTE|2027|count|price/);
  });

  it('sends nothing that nothing draws: what a thing held as another sort, its back, its remix', () => {
    const page = base();
    page.things = [
      thing('t_was00000', 'own/title', {
        fill: { text: 'TITLE', to: { $from: 'facts/phone', as: 'link' }, note: 'LEFTOVER' },
        look: { size: 'big', shape: 'LEFTLOOK' },
        back: { words: 'BACKWORDS' },
        from: { remix: 'REMIX', by: 'MAKER' },
      }),
      thing('t_list0000', 'own/list', {
        fill: { items: { $from: 'lists/l_bread', as: 'own' } },
      }),
      thing('t_gone0000', 'old/gone', { fill: { words: 'OFFTHESHELF' } }),
    ];
    const [rye] = page.lists[0]?.items ?? [];
    if (rye) Object.assign(rye, { sound: 'f_cccccccccccccccc', count: 3 });
    const on: Records = { get: (is) => (is === 'old/gone' ? undefined : shelf.get(is, 1)) };
    const out = shown(page, without(), on);
    expect(text(out)).not.toMatch(/tel:|LEFT|BACKWORDS|REMIX|f_cccccccccccccccc|OFFTHESHELF/);
    expect(out.things[0]).toMatchObject({ fill: { text: 'TITLE' }, look: { size: 'big' } });
    expect(text(out)).toContain('RYEPRICE');
  });

  it('switches one link, and one line of one thing', () => {
    const oneLink = seen(without('links/u_1'));
    expect(text(oneLink)).not.toMatch(/LINKONE|one\.example/);
    expect(text(oneLink)).toContain('LINKTWO');
    const oneLine = seen(without('t_mine0000/w_1'));
    expect(text(oneLine)).not.toMatch(/INNERONE|HANDPRICE/);
    expect(text(oneLine)).toContain('INNERTWO');
    expect(idsOf(seen(without('t_mine0000/w_1', 't_mine0000/w_2')))).not.toContain('t_mine0000');
  });

  it('takes out a room with everything in it, and whatever led there', () => {
    for (const how of ['r_more', 'b_far', 't_faraway0']) {
      const page = seen(without(how));
      expect(text(page)).not.toMatch(/FARAWAY|ROOMNAME|r_more|b_far/);
      expect(idsOf(page)).toContain('t_tofar000');
    }
    const page = base();
    // A button that did nothing but lead there goes with the room, and its own band and room with it.
    page.rooms.push({ id: 'r_door', word: 'door', name: 'DOORROOM' });
    page.bands.push({ id: 'b_door', room: 'r_door', way: 'one' });
    page.things.push(
      thing('t_door0000', 'test/doors', { band: 'b_door', fill: { rooms: ['r_more'] } }),
    );
    const doors: Records = {
      get: (is) =>
        is === 'test/doors'
          ? {
              ...board,
              key: is,
              fill: { rooms: { kind: 'list', max: 9, of: { kind: 'text', max: 80 } } },
              starts: ['rooms'],
              recipes: [],
            }
          : shelf.get(is, 1),
    };
    expect(text(shown(page, without(), doors))).toContain('DOORROOM');
    expect(text(shown(page, without('r_more'), doors))).not.toMatch(/DOORROOM|r_door|t_door0000/);
  });

  it('shows nothing on a private link but what was switched on for it', () => {
    const page = seen(only('t_board000'));
    expect(idsOf(page)).toEqual(['t_board000']);
    expect(page.bands.map((one) => one.id)).toEqual(['b_one']);
    expect(page).toMatchObject({ facts: {}, rooms: [], name: 'Bakery' });
    expect(idsOf(seen(only()))).toEqual([]);
    // The things that show facts, without a fact.
    expect(idsOf(seen(only('t_facts000', 't_call0000', 't_links000')))).toEqual([]);
    expect(seen(only('t_facts000', 'facts/mail')).facts).toEqual({ mail: 'MAIL@a.example' });
  });

  it('keeps a gift between the two, and never says which page a thing was taken from', () => {
    const page = base();
    page.gift = { to: 'RECEIVER', from: 'GIVER', words: 'PERSONAL', day: '2026-12-24' };
    expect(text(seen(without(), page))).not.toMatch(/GIVER|RECEIVER|PERSONAL|2026-12-24|p_theirs/);
    const said = seen({ ...without(), show: ['gift'] }, page);
    expect(said.gift).toEqual({ to: 'Bakery', from: 'GIVER' });
    expect(said.things.find((one) => one.id === 't_call0000')?.from).toEqual({ by: 'MAKER' });
  });

  it('leaves out what its owner hid from everybody, whatever a link says', () => {
    const page = base();
    page.things = page.things.map((one) =>
      one.id === 't_board000' ? { ...one, hidden: true } : one,
    );
    page.bands = page.bands.map((one) => (one.id === 'b_two' ? { ...one, hidden: true } : one));
    expect(text(seen({ ...without(), show: ['t_board000', 'b_two'] }, page))).not.toMatch(
      /RYE|t_board000|b_two|BYHAND/,
    );
  });

  it('knows who uses a list, and which documents stand on a page', () => {
    expect(usersOf(base(), 'l_bread')).toEqual(['t_board000', 't_card0000']);
    expect(docsOf({ x: 'd_aaaaaaaaaaaaaaaa' } as unknown as Page)).toEqual(['d_aaaaaaaaaaaaaaaa']);
  });
});

/**
 * Every text on a random page is a word of its own. What a link should show is worked out here a second time, the slow way: a word is
 * allowed only if a thing, a band or a room that is on holds it. Then the answer is searched for every other word and file, and for
 * the ones that have to be there.
 */
describe('600 random pages through random links', () => {
  it('never hold a word, a file or an id that is switched off, and always what is on', () => {
    const r = random(42);
    let hidden = 0;
    let visible = 0;
    for (let i = 0; i < 600; i++) {
      const words: string[] = [];
      const page = randomPage(r, (what) => {
        const word = `${what}${r.id('q', 9)}`;
        words.push(word);
        return word;
      });
      const isPrivate = r.chance(0.5);
      const keys = keysOf(page);
      const link: Switches = {
        show: isPrivate ? keys.filter(() => r.chance(0.6)) : [],
        hide: [...keys, PRICES, REACH].filter(() => r.chance(isPrivate ? 0.1 : 0.25)),
        news: isPrivate ? 'hide' : 'show',
      };
      const said = text(shown(page, link, shelf));
      const { may, must } = byHand(page, link);
      const allowed = JSON.stringify(may);
      const ids = [...page.things, ...page.bands, ...page.rooms].map((one) => one.id);
      for (const secret of [...words, ...filesOf(page), ...ids]) {
        if (!allowed.includes(secret)) {
          hidden++;
          expect(said.includes(secret), `${secret} in page ${i}`).toBe(false);
        }
      }
      for (const word of must) {
        visible++;
        expect(said.includes(word), `${word} on page ${i}`).toBe(true);
      }
      expect(said).not.toContain('$from');
      expect(text(clean(JSON.parse(said)))).toBe(said);
    }
    expect(hidden).toBeGreaterThan(8_000);
    expect(visible).toBeGreaterThan(1_000);
  });
});

type Row = { id: string; name: string; price?: string };

/** Everything that may show, and words that have to. */
function byHand(page: Page, link: Switches): { may: unknown[]; must: string[] } {
  const on = (key: string) => isOn(link, page, key) && !link.hide.includes(key);
  const isSeen = (one: { id: string; hidden?: true }) => on(one.id) && !one.hidden;
  const roomOn = (id: string) => id === '' || on(id);
  const may: unknown[] = [page.name, page.line, page.look];
  const must: string[] = [];
  const priced = (rows: readonly Row[]) =>
    rows.map(({ price, ...row }) => (on(PRICES) ? { ...row, price } : row));
  const holds = new Set<string>();
  for (const one of page.things) {
    const band = page.bands.find((other) => other.id === one.band);
    if (!band || !isSeen(one) || !isSeen(band) || !roomOn(band.room)) continue;
    const {
      rows,
      own,
      text: says,
      plain,
    } = one.fill as {
      rows?: { $from: string };
      own?: Row[];
      text?: string;
      plain?: Json;
    };
    const { fill: _, does, ...rest } = one;
    const from = rows?.$from ?? '';
    const list = page.lists.find((other) => `lists/${other.id}` === from);
    const lines = [
      ...(list?.items.filter((item) => on(`${list.id}/${item.id}`)) ?? []),
      ...(own?.filter((item) => on(`${one.id}/${item.id}`)) ?? []),
    ];
    const links =
      from === 'facts/links'
        ? (page.facts.links?.filter((item) => on(`links/${item.id}`)) ?? [])
        : [];
    const had =
      (list?.items.length ?? 0) +
      (own?.length ?? 0) +
      (from === 'facts/links' ? (page.facts.links?.length ?? 0) : 0);
    if (had > 0 && lines.length + links.length === 0) continue;
    may.push(rest, says, plain, priced(lines), links);
    if (from === 'facts/phone' && on('facts/phone')) may.push(page.facts.phone);
    if (from === 'facts/place/city' && on('facts/place')) may.push(page.facts.place?.city);
    if (one.is === 'own/facts') {
      for (const fact of ['hours', 'place', 'phone', 'mail'] as const) {
        if (on(`facts/${fact}`)) may.push(page.facts[fact]);
      }
    } else if (!one.is.startsWith('own/')) {
      must.push(says as string, ...lines.map((item) => item.name));
    }
    holds.add(band.id);
    if (does?.open && roomOn(does.open)) may.push(does);
  }
  for (const band of page.bands) {
    if (!isSeen(band) || !roomOn(band.room)) continue;
    if (!holds.has(band.id) && page.things.some((one) => one.band === band.id)) continue;
    const { room: _, ...rest } = band;
    may.push(
      rest,
      page.rooms.find((one) => one.id === band.room),
    );
    if (
      band.title &&
      page.things.some(
        (one) =>
          one.band === band.id &&
          !one.is.startsWith('own/') &&
          must.includes((one.fill as { text?: string }).text ?? ''),
      )
    )
      must.push(band.title);
  }
  for (const room of page.rooms) {
    if (on(room.id) && !page.bands.some((band) => band.room === room.id)) may.push(room);
  }
  return { may, must };
}
