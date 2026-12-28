import { recipeFor } from '@hrizzup/brain';
import { emptyPage, type Page, resolve, type Thing } from '@hrizzup/page';
import { shelf } from '@hrizzup/shelf/all';
import { describe, expect, it } from 'vitest';
import { market } from '@/content/words/market.ts';
import { mika } from '@/examples/pages/mika.ts';
import type { Caller } from '@/lib/studio/call.ts';
import { browserOn, good, studioInFolder } from '@/lib/studio/testing.ts';
import { filled } from './mine.ts';
import { newTicket, type PickedUp, pickUp } from './pick-up.ts';
import { yours } from './yours.ts';

const load = async (key: string, version: number) => shelf.get(key, version) ?? null;
const [first] = shelf.cards;
if (!first) throw new Error('an empty shelf');
const what = { key: first.key, version: first.version, name: first.name };

/** Taken, and where it can be seen. */
async function take(wanted: PickedUp, call: Caller, ticket = newTicket()) {
  const picked = await pickUp(wanted, ticket, { call, load });
  if ('says' in picked) throw new Error(picked.says);
  return new URLSearchParams(picked.to.split('?')[1]);
}

const page = (more: Partial<Page> = {}): Page => ({
  ...emptyPage('person', 'Mira'),
  line: 'I bake',
  lists: [
    {
      id: 'l_bread',
      name: 'Bread',
      items: ['Rye', 'Plain', 'Seeded', 'The round one', 'Buns', 'Rolls'].map((name, at) => ({
        id: `i_${at}`,
        name,
        note: 'from seven',
        price: '4',
        when: 'today',
        count: 3,
        link: 'https://example.com/',
      })),
    },
  ],
  ...more,
});

describe('putting something from the marketplace on a page', () => {
  it('puts it at the end of the page somebody has, as one step', async () => {
    const { set, away } = studioInFolder();
    const { call } = browserOn(set);
    const { id } = good(await call('page.start', { page: mika.page }));
    const to = await take(what, call);
    expect(to.get('page')).toBe(id);
    const now = good(await call('page.get', { id }));
    expect(now.page.things).toHaveLength(mika.page.things.length + 1);
    const thing = now.page.things.find((one) => one.id === to.get('at'));
    expect(thing).toMatchObject({ is: what.key, ver: what.version });
    expect(now.page.bands.at(-1)?.id).toBe(thing?.band);
    expect(now.steps).toHaveLength(1);
    away();
  });

  it('gives somebody without a page one, with it as the first thing there', async () => {
    const { set, away } = studioInFolder();
    const { call } = browserOn(set);
    await take(what, call);
    const { pages } = good(await call('page.mine', {}));
    expect(pages).toHaveLength(1);
    const now = good(await call('page.get', { id: pages[0]?.id ?? '' }));
    expect(now.page.things.map(({ is }) => is)).toEqual([what.key]);
    away();
  });

  it('takes how a page looks, and nothing it says', async () => {
    const { set, away } = studioInFolder();
    const { call } = browserOn(set);
    const { id } = good(await call('page.start', { page: page() }));
    await take({ look: mika.page.look, name: 'A name as long as they come, '.repeat(3) }, call);
    const now = good(await call('page.get', { id }));
    expect(now.page).toEqual({ ...page(), look: mika.page.look });
    away();
  });

  it('says so when there is no connection', async () => {
    const { set, away } = studioInFolder();
    const { call, line } = browserOn(set);
    line.isUp = false;
    await expect(take(what, call)).rejects.toThrow(market.offline);
    away();
  });

  it('puts it there once, also when the answer got lost and somebody tapped again', async () => {
    const { set, away } = studioInFolder();
    const { call } = browserOn(set);
    const { id } = good(await call('page.start', { page: page() }));
    const ticket = newTicket();
    const deaf = (async (name, input) => {
      const answer = await call(name, input);
      return name === 'steps.add' ? { ok: false, why: 'offline', says: '' } : answer;
    }) as Caller;
    await expect(take(what, deaf, ticket)).rejects.toThrow(market.offline);
    expect((await take(what, call, ticket)).get('at')).toBe(ticket.thing);
    const now = good(await call('page.get', { id }));
    expect(now.page.things).toHaveLength(1);
    expect(now.steps).toHaveLength(1);
    away();
  });

  it('goes on their own page, not on a gift they are making for somebody', async () => {
    const { set, away } = studioInFolder();
    const { call } = browserOn(set);
    const own = good(await call('page.start', { page: page() }));
    await call('page.start', { page: page({ name: 'Anna' }), sort: 'gift' });
    expect((await take(what, call)).get('page')).toBe(own.id);
    away();
  });
});

describe('an element filled with what a page says', () => {
  it('is made of the page’s own name and lists, and of nothing that isn’t there', () => {
    const mine = page();
    const [list] = mine.lists;
    let poured = 0;
    for (const { key, version } of shelf.cards) {
      const record = shelf.get(key, version);
      if (!record || !list) continue;
      const fill = yours(mine, record);
      const thing = { id: 't_1', band: 'b_1', is: key, ver: version, fill, look: {} };
      const said = JSON.stringify(resolve(mine, thing, record));
      const pours = Boolean(recipeFor(record, list));
      expect(JSON.stringify(fill).includes('lists/l_bread'), key).toBe(pours);
      if (pours) {
        poured += 1;
        expect(said, key).toMatch(/rye/i);
      }
      if (JSON.stringify(record.fill).includes('"from":"name"'))
        expect(said, key).toContain('Mira');
    }
    expect(poured).toBeGreaterThan(20);
  });

  it('leaves a list out of a thing that is about something else', () => {
    const [list] = page().lists;
    const repairs = list && {
      ...list,
      name: 'Repairs',
      items: ['Zip', 'Hem', 'Lining', 'Button'].map((name, at) => ({ id: `i_${at}`, name })),
    };
    const mine = page({ lists: repairs ? [repairs] : [] });
    const about = shelf.cards.filter(({ bound }) => bound?.some((word) => word === 'bread'));
    expect(about.length).toBeGreaterThan(0);
    for (const { key, version } of about) {
      const record = shelf.get(key, version);
      if (record) expect(JSON.stringify(yours(mine, record)), key).not.toContain('lists/');
    }
  });

  it('stays as it begins on a page that has nothing yet', () => {
    const empty = page({ name: market.newPage, line: '', lists: [] });
    for (const { key, version } of shelf.cards) {
      const record = shelf.get(key, version);
      if (record) expect(yours(empty, record), key).toEqual({});
    }
  });
});

describe('a thing somebody only looks at', () => {
  const board = shelf.get('small/departures', 1);
  if (!board) throw new Error('no departures board');

  it('stands there with the words of the page they touched last, and nothing is put on it', async () => {
    const { set, away } = studioInFolder();
    const { call } = browserOn(set);
    const { id } = good(await call('page.start', { page: page() }));
    const seen = await filled(board, 't_shown', call);
    expect(seen?.page.name).toBe('Mira');
    expect(JSON.stringify(resolve(seen?.page as Page, seen?.thing as Thing, board))).toContain(
      'Seeded',
    );
    expect(good(await call('page.get', { id })).page.things).toEqual([]);
    away();
  });

  it('keeps the words it begins with for a stranger, and without a connection', async () => {
    const { set, away } = studioInFolder();
    const { call, line } = browserOn(set);
    expect(await filled(board, 't_shown', call)).toBeNull();
    good(await call('page.start', { page: page() }));
    line.isUp = false;
    expect(await filled(board, 't_shown', call)).toBeNull();
    away();
  });
});
