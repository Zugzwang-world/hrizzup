import type { Page } from '@hrizzup/page';

/** How many lines of a list stand in a page's opening. */
const LINES = 5;

/** Roughly how much of a screen each kind of thing fills, in fifths. Everything else, an element above all, counts as three. */
const FILLS: Readonly<Record<string, number>> = {
  'own/title': 2,
  'own/words': 1,
  'own/link': 1,
  'own/links': 1,
  'own/sound': 1,
  'own/list': 2,
  'own/facts': 2,
};

/** How many things of a grid or a strip stand in an opening: one row on a laptop. */
const ROW = 3;

/**
 * How a page begins: its first bands until about `fifths` fifths of a screen are full, and nothing after them, with long bands and
 * lists cut to their first lines. A window on the front draws this whole, so nothing in it is ever cut off in the middle.
 */
export function opening(page: Page, fifths: number): Page {
  const bands: Page['bands'] = [];
  const things: Page['things'] = [];
  let full = 0;
  for (const band of page.bands) {
    if (band.room !== '' || band.hidden) continue;
    const inside = page.things.filter((thing) => thing.band === band.id && !thing.hidden);
    const fills = (thing: Page['things'][number]) => FILLS[thing.is] ?? 3;
    let kept = inside;
    let tall = Math.max(0, ...inside.map(fills));
    if (band.way === 'grid' || band.way === 'strip') kept = inside.slice(0, ROW);
    if (band.way === 'one' || band.way === 'list') {
      tall = 0;
      kept = inside.filter((thing, at) => {
        const room = at === 0 || full + tall + fills(thing) / 2 <= fifths;
        if (room) tall += fills(thing);
        return room;
      });
    }
    if (kept.length === 0) continue;
    if (bands.length > 0 && full + tall / 2 > fifths) break;
    full += tall;
    bands.push(band);
    things.push(...kept);
  }
  return {
    ...page,
    bands,
    things,
    lists: page.lists.map((list) => ({ ...list, items: list.items.slice(0, LINES) })),
  };
}

/**
 * How many bands of an opening stand in a window on a phone. There everything lies under each other, so what is one screen on a laptop
 * can be three: a wall of such windows would never end.
 */
export function bandsOnPhone(page: Page): number {
  let full = 0;
  let count = 0;
  for (const band of page.bands) {
    const tall = page.things
      .filter((thing) => thing.band === band.id)
      .reduce((sum, thing) => sum + (thing.is === 'own/list' ? 3 : (FILLS[thing.is] ?? 3)), 0);
    if (count > 0 && full + tall / 2 > 4.5) break;
    full += tall;
    count += 1;
  }
  return count;
}

/** A gift before it is opened: whom it is for and whom it is from, in the page's own look. */
export function cover(page: Page, to: string, from: string): Page {
  return {
    ...page,
    rooms: [],
    bands: [{ id: 'b_cover', room: '', way: 'full' }],
    things: [
      {
        id: 't_cover',
        band: 'b_cover',
        is: 'own/title',
        ver: 1,
        fill: { text: to, under: from },
        look: { size: 'big', align: 'middle' },
      },
    ],
  };
}

/**
 * How many of twelve columns each window takes on a laptop. Rows of two, never the same split twice in a row, and a last one that
 * stands alone takes the whole width.
 */
export function spans(count: number): number[] {
  const rows = [
    [7, 5],
    [4, 8],
    [8, 4],
    [5, 7],
  ] as const;
  return Array.from({ length: count }, (_, at) => {
    if (at === count - 1 && at % 2 === 0) return 12;
    return rows[Math.floor(at / 2) % rows.length]?.[at % 2 === 0 ? 0 : 1] ?? 6;
  });
}
