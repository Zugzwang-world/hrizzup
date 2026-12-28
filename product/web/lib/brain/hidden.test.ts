import { apply, type Page, type Switches } from '@hrizzup/page';
import { shelf } from '@hrizzup/shelf/all';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { type Carry, Diary, HAND } from '../../../packages/brain/src/fixtures/diary.ts';
import { Maker } from '../../../packages/brain/src/panel/panel.ts';
import { offerPage } from './gate.ts';
import type { PageLike } from './package.ts';
import { onStaging } from './testing.ts';

/**
 * What a link hides is in no digest, not even as a trace (packages/brain/CHARTER.md, 4.1). The gate makes the page as the main link
 * shows it, so lane A can't hand it the wrong one: with the real `shown` and the real `digest`, a page that has things, parts, a
 * room, lines of a list, a list and a fact its link switched off gives exactly the digest of the same page where they never were.
 */

beforeAll(() => onStaging(vi.stubEnv));
afterAll(() => vi.unstubAllEnvs());

const carry = apply as unknown as Carry;
const WHO = { id: '11111111-2222-4333-8444-555555555555', testAccount: false };

/** Everything the link of this page can switch off, by what it is. */
type Hidden = {
  thing: string;
  band: string;
  /**
   * A part that holds a thing which shows a list of its own. A list is no switch of a link: it is hidden when every thing that shows
   * it is.
   */
  orders: string;
  room: string;
  /** Lines of the list that another thing shows. */
  lines: string[];
  fact: string;
};

/**
 * A page of somebody who bakes: what everybody sees, and one of each of what can be hidden. Its owner did all of it by hand, hidden
 * things included, so the steps know all of it.
 */
function bakery(): { page: Page; hidden: Hidden; steps: Diary<PageLike>['steps'] } {
  const make = new Maker('hid', { kind: 'person', name: 'Ina', facts: {} });
  const nights = make.list('Nights', [
    ['The cellar', { when: '2027-02-01' }],
    ['The boat', { when: '2027-03-01' }],
    // Three of five lines have a price: seen whole, it is a list of prices.
    ['Cake', { price: '4' }],
    ['Bread', { price: '3' }],
    ['Rolls', { price: '2' }],
  ]);
  const orders = make.list('Orders', [
    ['For Sam', { price: '9' }],
    ['For Kim', { price: '8' }],
  ]);
  make.band(
    {},
    ['own/title', { text: 'Ina bakes bread' }],
    ['own/words', { text: 'Bread, mostly.' }],
    ['own/picture', { picture: make.photo() }],
    ['own/words', { text: 'Only for the people I told' }],
  );
  make.band({ way: 'side' }, ['own/list', nights], ['own/facts', {}]);
  make.band(
    { way: 'grid' },
    ['own/words', { text: 'A part nobody sees' }],
    ['own/words', { text: 'x' }],
  );
  make.band({ way: 'one' }, ['own/list', orders]);
  const start = make.page as unknown as Page;
  const room = 'r_hid00001';
  make.band({ room }, ['own/words', { text: 'In the private room' }]);
  start.rooms.push({ id: room, word: 'private', name: 'Private' });
  start.facts = { mail: 'ina@example.org', phone: '+43 1 555 0100' };

  const [, words, , extra, listed, , loose, , , inRoom] = start.things;
  const [, side, grid, order] = start.bands;
  const nightList = start.lists[0];
  if (!(words && extra && listed && loose && inRoom && side && grid && order && nightList)) {
    throw new Error('the page is not as the test thinks');
  }
  const hidden: Hidden = {
    thing: extra.id,
    band: grid.id,
    orders: order.id,
    room,
    lines: nightList.items.slice(2).map((item) => `${nightList.id}/${item.id}`),
    fact: 'facts/phone',
  };

  const diary = new Diary(start as unknown as PageLike, carry);
  const text = (id: string, to: string) => ({
    do: 'set' as const,
    at: `things/${id}/fill/text`,
    to,
  });
  diary.do(HAND, [text(words.id, 'Bread, mostly, and rolls.'), text(extra.id, 'Told to nobody')]);
  diary.do(HAND, [{ do: 'set', at: 'facts/phone', to: '+43 1 555 0101' }]);
  diary.do(HAND, [{ do: 'set', at: 'facts/mail', to: 'ina@example.org' }]);
  diary.do(HAND, [text(loose.id, 'Not for you'), text(inRoom.id, 'Or you')]);
  diary.do(HAND, [{ do: 'set', at: `bands/${side.id}/way`, to: 'strip' }]);
  return { page: diary.page as unknown as Page, hidden, steps: diary.steps };
}

const ids = ({ thing, band, orders, room, lines, fact }: Partial<Hidden>) => [
  ...[thing, band, orders, room, fact].filter((one) => one !== undefined),
  ...(lines ?? []),
];

/** The same page where what is named never was. */
function without(page: Page, gone: Partial<Hidden>): Page {
  const drop = new Set(ids(gone));
  const rooms = page.rooms.filter((one) => !drop.has(one.id));
  const bands = page.bands.filter(
    (one) => !drop.has(one.id) && (one.room === '' || rooms.some((room) => room.id === one.room)),
  );
  const things = page.things.filter(
    (one) => !drop.has(one.id) && bands.some((band) => band.id === one.band),
  );
  const used = JSON.stringify(things.map((one) => one.fill));
  const items = new Set((gone.lines ?? []).map((line) => line.split('/')[1]));
  const { phone: _, ...facts } = page.facts;
  return {
    ...page,
    facts: gone.fact ? facts : page.facts,
    rooms,
    bands,
    things,
    lists: page.lists
      .filter((one) => used.includes(`lists/${one.id}`))
      .map((one) => ({ ...one, items: one.items.filter((item) => !items.has(item.id)) })),
  };
}

/** What the gate hands the database for this page and this main link. */
async function offered(page: Page, link: Switches, steps: Diary<PageLike>['steps']) {
  const asked: { text: string; values?: unknown[] }[] = [];
  const query = async (text: string, values?: unknown[]) => {
    asked.push({ text, ...(values ? { values } : {}) });
    return { rows: [{ answer: { in: true } }] };
  };
  await offerPage({ query } as never, {
    who: WHO,
    sort: 'mine',
    id: 'p_hid00001',
    version: page,
    link,
    steps,
    shelf,
    place: null,
    learn: true,
  });
  const call = asked.find((one) => one.text.includes('brain.offer'));
  if (!call) throw new Error('nothing was offered');
  return JSON.parse(String(call.values?.[3])) as {
    own: number;
    bands: string[];
    things: { is: string; list?: string }[];
  };
}

const showing = (hide: string[]): Switches => ({ show: [], hide, news: 'show' });

describe('what the main link hides', () => {
  it('4.1 is in no digest: a hidden thing, part, room, line, list or fact changes nothing', async () => {
    const { page, hidden, steps } = bakery();
    const all = await offered(page, showing([]), steps);
    const seen = await offered(page, showing(ids(hidden)), steps);
    const never = await offered(without(page, hidden), showing([]), steps);
    expect(seen).toEqual(never);
    // The test isn't empty: with nothing switched off the page is another one.
    expect(all).not.toEqual(seen);
    expect(all.things.length).toBeGreaterThan(seen.things.length);
    expect(all.bands.length).toBeGreaterThan(seen.bands.length);
    // Each kind alone: as if it never was, and not the page that shows it.
    for (const one of Object.keys(hidden) as (keyof Hidden)[]) {
      const part = { [one]: hidden[one] } as Partial<Hidden>;
      const alone = await offered(page, showing(ids(part)), steps);
      expect(alone, one).toEqual(await offered(without(page, part), showing([]), steps));
      expect(alone, one).not.toEqual(all);
    }
  });

  it('4.1 the lines of a list that a thing hides are not counted, and nor is a list nobody sees', async () => {
    const { page, hidden, steps } = bakery();
    const lists = async (hide: string[]) =>
      (await offered(page, showing(hide), steps)).things.flatMap((thing) =>
        thing.list ? [thing.list] : [],
      );
    // Whole, the first is a list of prices, and so is the second; without its prices, the first is one of days.
    expect(await lists([])).toEqual(['priced', 'priced']);
    expect(await lists(hidden.lines)).toEqual(['dated', 'priced']);
    expect(await lists([...hidden.lines, hidden.orders])).toEqual(['dated']);
  });

  it('4.1 what was done by hand to what nobody sees is not counted for the gate either', async () => {
    const { page, hidden, steps } = bakery();
    const all = await offered(page, showing([]), steps);
    const seen = await offered(page, showing(ids(hidden)), steps);
    expect(seen.own).toBeLessThan(all.own);
    expect(seen.own).toBeGreaterThan(0);
  });
});
