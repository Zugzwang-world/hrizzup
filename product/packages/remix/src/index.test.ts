import { apply, fit as check, clean, emptyPage, type Page, type Thing } from '@hrizzup/page';
import { shelf } from '@hrizzup/shelf';
import { expect, it } from 'vitest';
import { chain, cross, deck, dials, four, mix, moves, paint } from './index.ts';

const page: Page = clean({
  ...emptyPage('person', 'Mali'),
  bands: [{ id: 'b_one', room: '', way: 'one' }],
  things: [
    { id: 't_aaaaaaaa', band: 'b_one', is: 'own/words', ver: 1, fill: { words: 'Hi' }, look: {} },
  ],
});
const other: Page = { ...page, look: { ...page.look, light: 'night' } };

it('answers every call with ops that work on the page', () => {
  const all = [
    paint(page, ['#000000', '#111111', '#ffffff', '#ff0000', '#00ff00']),
    dials(page, { night: 80 }),
    dials(page, { loud: 10 }, 't_aaaaaaaa'),
    mix('light', other, page),
    ...four(page, 't_aaaaaaaa').map((one) => one.ops),
    ...deck().map((one) => one.play?.(page, 1) ?? []),
    moves(page, shelf, { do: 'words', id: 't_aaaaaaaa', words: 'Hello' })?.ops ?? [],
    moves(page, shelf, {
      do: 'own',
      is: 'own/link',
      band: 'b_one',
      fill: { to: 'https://a.example' },
    })?.ops ?? [],
    moves(page, shelf, { do: 'away', id: 't_aaaaaaaa' })?.ops ?? [],
  ];
  for (const ops of all) {
    const done = apply(page, ops);
    expect(done.left).toEqual([]);
    expect(check(done.page, shelf).filter((one) => one.stop)).toEqual([]);
  }
  expect(four(page, null)).toHaveLength(4);
  expect(moves(page, shelf, { do: 'away', id: 't_gonegone' })).toBeNull();
  expect(cross(page, other)).toHaveLength(4);
  expect(chain({ ...(page.things[0] as Thing), from: { by: 'Ann' } })).toEqual([{ by: 'Ann' }]);
});
