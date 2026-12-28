import { WAY_NAMES } from '@hrizzup/letters';
import { ownRecords } from '@hrizzup/page';
import { shelf as elements } from '@hrizzup/shelf/all';
import { describe, expect, it } from 'vitest';
import { applied } from './apply.ts';
import { bakery } from './fixtures/pages.ts';
import { unsound } from './fixtures/sound.ts';
import { GROUND_NAMES, HANDS, TEXT_FACES } from './look.ts';
import { moves } from './moves.ts';
import type { Page } from './page.ts';
import * as told from './told.ts';
import { readMove, WORDS } from './vocabulary.ts';

const { ANSWER, CHAPTERS, EXAMPLES, MOVES, RULES, SMALL, START } = told;
const all: Record<string, string> = {
  START,
  RULES,
  SMALL,
  ...Object.fromEntries(Object.entries(MOVES).map(([name, text]) => [`moves, ${name}`, text])),
  ...Object.fromEntries(Object.entries(ANSWER).map(([name, text]) => [`answer, ${name}`, text])),
  ...Object.fromEntries(EXAMPLES.map(({ asked, answer }) => [asked, answer])),
  ...CHAPTERS,
};

/** Every object in a text that is JSON, the outermost ones. */
function objects(text: string): Record<string, unknown>[] {
  const found: Record<string, unknown>[] = [];
  for (let n = 0; n < text.length; n++) {
    if (text[n] !== '{') continue;
    for (let end = text.indexOf('}', n); end > 0; end = text.indexOf('}', end + 1)) {
      try {
        found.push(JSON.parse(text.slice(n, end + 1)));
        n = end;
        break;
      } catch {
        // the bracket belonged to something inside it
      }
    }
  }
  return found;
}
const movesIn = (text: string) =>
  objects(text).flatMap((one) =>
    Array.isArray(one.moves) ? (one.moves as Record<string, unknown>[]) : 'do' in one ? [one] : [],
  );

/** The page the examples speak of. */
const own = (id: string, band: string, is: string, fill: object) => ({
  ...{ id, band, is, ver: 1, look: {}, fill },
});
const poppy = { id: 'i_poppy', name: 'Poppy roll', price: '25' };
const bread = bakery.lists[0]?.items ?? [];
const plain: Page = {
  ...bakery,
  lists: [
    {
      id: 'l_menu',
      name: 'Bread',
      items: [poppy, ...bread.map(({ id, name, price = '' }) => ({ id, name, price }))],
    },
    { id: 'l_left', name: 'Left today', items: bread.map(({ picture: _, ...one }) => one) },
  ],
  rooms: [],
  bands: ['b_top', 'b_photos', 'b_menu', 'b_table'].map((id) => ({
    ...(bakery.bands[0] as Page['bands'][number]),
    id,
  })),
  things: [
    own('t_name', 'b_top', 'own/title', { text: { $from: 'name' } }),
    own('t_words', 'b_top', 'own/words', { text: 'We stop when it is gone.' }),
    own('t_photo', 'b_photos', 'own/picture', { picture: 'f_ovendoor22000000' }),
    own('t_album', 'b_photos', 'own/pictures', {
      pictures: ['f_whiteloaf1000000', 'f_ovendoor22000000'].map((picture, n) => ({
        ...{ id: `i_${n}`, picture },
      })),
    }),
    own('t_menu', 'b_menu', 'own/list', { items: { $from: 'lists/l_menu', as: 'own' } }),
  ] as Page['things'],
};
const put = moves(
  plain,
  elements,
  { do: 'put', what: 'small/eleven-left', from: 'l_left', where: 'in b_table' },
  { seed: 'told' },
);
if (!put.ok) throw new Error(put.says);
const page: Page = JSON.parse(
  JSON.stringify(applied(plain, put.ops)).replaceAll(put.made?.[0] as string, 't_left'),
);
/** The examples' names on that page. A photo of theirs has a longer one. */
const there = (move: unknown) =>
  JSON.parse(
    JSON.stringify(move)
      .replaceAll('f_yard_example', 'f_whiteloaf1000000')
      .replaceAll('_example', ''),
  );

describe('what a person’s AI is told', () => {
  it('is as short as the ways it goes', () => {
    const most: [string, string, number][] = [
      ['START', START, 900],
      ['RULES', RULES, 1400],
      ['long', MOVES.long, 9000],
      ['short', MOVES.short, 2500],
      ['few', MOVES.few, 1200],
      ['SMALL', SMALL, 900],
      ...Object.entries(CHAPTERS).map(
        ([name, text]) => [name, text, 6000] as [string, string, number],
      ),
    ];
    for (const [name, text, max] of most) expect(text.length, name).toBeLessThanOrEqual(max);
    // a text for the clipboard, and one for a small model, with room left for the page itself
    const examples = EXAMPLES.map(({ asked, answer }) => asked + answer).join('');
    expect((ANSWER.paste + RULES + MOVES.short + examples).length).toBeLessThan(7000);
    expect((ANSWER.free + RULES + MOVES.few + examples).length).toBeLessThan(4500);
  });

  it('names every move, and everything there is to choose from', () => {
    for (const word of WORDS) {
      expect(MOVES.long, word).toMatch(new RegExp(`^${word}: `, 'm'));
      expect(MOVES.short, word).toMatch(new RegExp(`^${word}: `, 'm'));
      expect(movesIn(MOVES.long).map((move) => move.do)).toContain(word);
    }
    const names = [...GROUND_NAMES, ...Object.keys(TEXT_FACES), ...Object.keys(HANDS)];
    for (const name of [...names, ...WAY_NAMES])
      expect(MOVES.long).toMatch(new RegExp(`\\b${name}\\b`));
    for (const is of Object.keys(ownRecords)) expect(MOVES.long).toContain(is.replace('own/', ''));
  });

  it.each(Object.entries(all))('%s: every move in it does what it says', (_, text) => {
    for (const move of movesIn(text)) {
      if (JSON.stringify(move).includes('…')) continue;
      const read = readMove(there(move));
      if ('no' in read) throw new Error(`${JSON.stringify(move)}: ${read.no}`);
      // tried the strict way: as a person's own AI, that has to say where facts come from
      const done = moves(page, elements, read.ok, { seed: 'told', by: 'ai', zone: 'Asia/Bangkok' });
      if (!done.ok) throw new Error(`${JSON.stringify(move)}: ${done.says}`);
      expect(done.ops.length, JSON.stringify(move)).toBeGreaterThan(0);
      expect(done.note, JSON.stringify(move)).toBeUndefined();
      expect(unsound(applied(page, done.ops), elements)).toEqual([]);
      if (move.says) {
        expect(done.says).toBe(move.says);
        expect([...String(move.says)].length).toBeLessThanOrEqual(80);
      }
    }
  });

  it('gets answers that can be used', () => {
    // a small page, and what a model answered to five wishes when it was given nothing but these words (28 December 2026)
    const photos = ['f_yard000000000001', 'f_hands00000000002', 'f_logo000000000003'];
    const nok: Page = {
      ...plain,
      name: 'Nok Repairs',
      line: 'Bikes, prams, anything with a chain',
      facts: { place: { words: 'Canal Road 8, under the bridge' } },
      lists: [{ id: 'l_prices01', name: 'Prices', items: [{ ...poppy, name: 'Flat tyre' }] }],
      bands: ['b_a1b2c3d4', 'b_e5f6g7h8', 'b_i9j0k1l2'].map((id) => ({
        ...(bakery.bands[0] as Page['bands'][number]),
        id,
      })),
      things: [
        own('t_nameq1w2', 'b_a1b2c3d4', 'own/title', { text: { $from: 'name' } }),
        own('t_wordse3r4', 'b_a1b2c3d4', 'own/words', {
          text: 'Welcome to Nok Repairs! My father started here in 1988 with one pump.',
        }),
        own('t_albumt5y6', 'b_e5f6g7h8', 'own/pictures', {
          pictures: photos.map((picture, n) => ({ id: `i_${n}`, picture })),
        }),
        own('t_listu7i8', 'b_i9j0k1l2', 'own/list', {
          items: { $from: 'lists/l_prices01', as: 'own' },
        }),
      ] as Page['things'],
    };
    const answers = [
      '{"moves":[{"do":"piece","on":"t_albumt5y6","take":"f_yard000000000001","where":"first, full screen","says":"The yard is the first thing now"},{"do":"words","on":"t_wordse3r4","to":"My father started here in 1988 with one pump.","says":"Kept your line about your father, cut the rest"},{"do":"band","on":"b_e5f6g7h8","way":"side","says":"Set the other two photos side by side"}]}',
      '{"moves":[{"do":"fact","fact":"hours","to":"Tue-Sun 09:00-18:00","said":"we\'re open tuesday to sunday, nine till six, monday we fish","says":"Put your opening hours in"},{"do":"own","what":"words","text":"Monday we fish","where":"below t_nameq1w2","says":"Put your Monday line under your name"},{"do":"own","what":"facts","where":"above t_listu7i8","says":"Showed your address and hours above the prices"}]}',
      '{"moves":[{"do":"piece","on":"t_albumt5y6","take":"f_yard000000000001","where":"first, full screen","says":"The wall photo is the first thing now"},{"do":"look","colours":["#ffffff","#222222","#a8472b"],"says":"Swapped the blue for a rust red"}]}',
      '{"moves":[{"do":"place","on":"t_albumt5y6","where":"first"},{"do":"look","colours":["#ffffff","#222222","#a8472b"]}]}',
    ];
    for (const answer of answers) {
      let now = nok;
      for (const move of movesIn(answer)) {
        const read = readMove(move);
        if ('no' in read) throw new Error(read.no);
        const done = moves(now, elements, read.ok, {
          seed: 'told',
          by: 'ai',
          zone: 'Asia/Bangkok',
        });
        if (!done.ok) throw new Error(`${JSON.stringify(move)}: ${done.says}`);
        now = applied(now, done.ops);
        expect(unsound(now, elements), JSON.stringify(move)).toEqual([]);
      }
    }
  });

  it('changes nothing if an example is pasted back', () => {
    for (const [name, text] of Object.entries(all)) {
      for (const [id] of text.matchAll(/\b[tblrf]_[A-Za-z0-9_]+/g)) {
        expect(id, name).toMatch(/_example$/);
      }
    }
    for (const { answer } of EXAMPLES) {
      const { say, moves: some } = JSON.parse(answer);
      expect(say.length).toBeGreaterThan(20);
      expect(some.length).toBeLessThanOrEqual(4);
      for (const move of some) expect(JSON.stringify(move)).toContain('_example');
    }
  });

  it('keeps its own rules: no praise, no empty words on a page', () => {
    const empty = /\b(welcome to|passion|journey|crafted|discover|elevate|seamless|unleash)\b/i;
    for (const [name, text] of Object.entries(all)) {
      for (const move of movesIn(text)) expect(JSON.stringify(move), name).not.toMatch(empty);
      expect(text, name).not.toMatch(/[!]|—|\p{Extended_Pictographic}/u);
    }
  });
});
