import { clean, type Json, newId, type Page, type Thing, wordsOf } from '@hrizzup/page';
import { shelf } from '@hrizzup/shelf/all';
import { describe, expect, it } from 'vitest';
import { bakery, PHONE } from './testing.ts';
import { cameText, heldOf, oneText, pageText } from './told.ts';

/** What the lines about a page say, and how long they get. */
const on = (page: Page) => heldOf({ page: clean(page), files: {}, started: null });
const words = (id: string, band: string, text: string) => ({
  id,
  band,
  is: 'own/words',
  ver: 1,
  fill: { text } as Json,
  look: {},
});
const lineOf = (page: Page, id: string) =>
  pageText(on(page), shelf, 9000, true)
    .split('\n')
    .find((one) => one.includes(id));

describe('a line about a thing', () => {
  it('says where it leads, what a list puts into it, and only facts there are', () => {
    const page = bakery();
    page.facts.hours = undefined as never;
    const file = 'f_0123456789abcdef';
    page.lists.push({
      id: 'l_album0000',
      name: 'Album',
      items: [{ id: 'i_one00000', name: 'Yard', picture: file }],
    });
    page.things.push(
      {
        ...words('t_order000', 'b_top00000', ''),
        is: 'own/link',
        fill: { says: 'Order', to: 'https://shop.example/bread' },
      },
      { ...words('t_facts000', 'b_top00000', ''), is: 'own/facts', fill: {} },
      {
        ...words('t_album000', 'b_top00000', ''),
        is: 'own/pictures',
        fill: { pictures: { $from: 'lists/l_album0000', as: 'own' } } as Json,
      },
    );
    expect(lineOf(page, 't_order000')).toContain('leads to https://shop.example/bread');
    expect(lineOf(page, 't_facts000')).toContain('shows phone, mail');
    expect(lineOf(page, 't_album000')).toContain(`shows ${file}`);
  });

  it('keeps a word that is a day or a time, and leaves out a whole week of them', () => {
    const page = bakery();
    page.things.push(words('t_day00000', 'b_top00000', 'Friday'));
    expect(lineOf(page, 't_day00000')).toContain('“Friday”');
    page.things.push({
      ...words('t_soon00000', 'b_top00000', ''),
      is: 'small/back-in-ten-minutes',
      fill: {
        days: ['Tuesday', 'Wednesday', 'Thursday'].map((day) => ({
          id: newId('item'),
          on: day,
          from: '09:00',
          until: '17:00',
        })),
      } as Json,
    });
    expect(wordsOf(page, page.things.at(-1) as Thing, shelf)).toContain('09:00');
    expect(lineOf(page, 't_soon00000')).toMatch(/back-in-ten-minutes\)$/);
  });
});

describe('what one look tells', () => {
  it('never grows past its limit, and says what it left out', () => {
    const page = bakery();
    page.rooms = [{ id: 'r_oven0000', word: 'the-oven', name: 'The oven' }];
    page.bands.push({ id: 'b_oven0000', room: 'r_oven0000', way: 'one' });
    for (let i = 0; i < 100; i++)
      page.things.push(words(newId('thing'), 'b_oven0000', `${i} ${'long '.repeat(150)}`));
    page.lists.push({
      id: 'l_long00000',
      name: 'Long',
      items: Array.from({ length: 200 }, (_, i) => ({
        id: newId('item'),
        name: `Bread ${i}`,
        note: 'crusty '.repeat(40),
      })),
    });
    const held = on(page);
    for (const at of ['r_oven0000', 'b_oven0000', 'l_long00000']) {
      const text = oneText(held, shelf, at, 11_200) ?? '';
      expect(text.length).toBeLessThanOrEqual(11_200);
      expect(text.length).toBeGreaterThan(3000);
    }
    expect(oneText(held, shelf, 'r_oven0000', 4000)).toMatch(/\d+ more: look at b_oven0000/);
  });
});

describe('what a change brought', () => {
  it('never tells half a phone number in a long title', () => {
    const title = `${'Ring me any time after the bread is out of the oven, on '.padEnd(70, '.')}${PHONE}`;
    const page = bakery();
    page.bands.push({ id: 'b_ring0000', room: '', way: 'one', title });
    const ops = [
      {
        do: 'add',
        in: 'bands',
        one: { id: 'b_ring0000', room: '', way: 'one', title },
        after: null,
      },
    ] as const;
    const came = cameText(ops, on(page).page, page);
    expect(came).toContain('part b_ring0000');
    expect(came).not.toMatch(/\+44|7946/);
  });
});
