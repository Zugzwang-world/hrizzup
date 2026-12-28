import { describe, expect, it } from 'vitest';
import { random, randomPage } from '../testing.ts';
import type { Page } from '../types.ts';
import { isOn, keysOf, PRICES, REACH, type Switches, showsOf, switched } from './on.ts';

const thing = (id: string, band: string, is: string, fill: Page['things'][number]['fill']) => ({
  id,
  band,
  is,
  ver: 1,
  fill,
  look: {},
});

const page = {
  v: 2,
  kind: 'business',
  name: 'Ploy bakes',
  line: '',
  facts: {
    phone: '+66 1',
    mail: 'a@b.example',
    links: [{ id: 'u_1', to: 'https://x.example', says: 'X' }],
  },
  lists: [
    {
      id: 'l_bread',
      name: 'Bread',
      items: [
        { id: 'i_rye', name: 'Rye' },
        { id: 'i_bun', name: 'Bun' },
      ],
    },
  ],
  rooms: [{ id: 'r_shop', word: 'shop', name: 'Shop' }],
  bands: [
    { id: 'b_top', room: '', way: 'one' },
    { id: 'b_shop', room: 'r_shop', way: 'one' },
  ],
  things: [
    thing('t_title', 'b_top', 'own/title', { text: 'Hi' }),
    thing('t_list', 'b_shop', 'own/list', { rows: { $from: 'lists/l_bread' } }),
    thing('t_row', 'b_shop', 'own/pictures', { pictures: [{ id: 'p_1' }, { id: 'p_2' }] }),
  ],
  look: {},
} as unknown as Page;

const main: Switches = { show: [], hide: [], news: 'show' };
const kept: Switches = { show: [], hide: [], news: 'hide' };

describe('what a link shows', () => {
  it('follows what somebody switched, whichever way news goes', () => {
    for (const news of ['show', 'hide'] as const) {
      const link: Switches = {
        show: ['t_title', 'facts/phone'],
        hide: ['t_list', 'links/u_1'],
        news,
      };
      expect(isOn(link, page, 't_title')).toBe(true);
      expect(isOn(link, page, 'facts/phone')).toBe(true);
      expect(isOn(link, page, 't_list')).toBe(false);
      expect(isOn(link, page, 'links/u_1')).toBe(false);
    }
  });

  it('shows what is new on the main link and keeps it back on a private one', () => {
    for (const key of ['t_new', 'facts/phone', 'links/u_1', 'met/m_1']) {
      expect(isOn(main, page, key)).toBe(true);
      expect(isOn(kept, page, key)).toBe(false);
    }
  });

  it('shows a new item of a list shown whole, and keeps it back once somebody chose among its items', () => {
    expect(isOn(kept, page, 'l_bread/i_new')).toBe(true);
    expect(isOn({ ...kept, hide: ['l_bread/i_rye'] }, page, 'l_bread/i_new')).toBe(false);
    expect(isOn({ ...main, hide: ['l_bread/i_rye'] }, page, 'l_bread/i_new')).toBe(true);
    expect(isOn({ ...kept, hide: ['l_bread/i_rye'] }, page, 't_row/p_1')).toBe(true);
    expect(isOn({ ...kept, hide: ['t_row/p_2'] }, page, 't_row/p_3')).toBe(false);
  });

  it('shows a band or a room on a private link as soon as something in it is on', () => {
    expect(isOn(kept, page, 'b_shop')).toBe(false);
    const link = { ...kept, show: ['t_list'] };
    expect(isOn(link, page, 'b_shop')).toBe(true);
    expect(isOn(link, page, 'r_shop')).toBe(true);
    expect(isOn(link, page, 'b_top')).toBe(false);
    expect(isOn({ ...link, hide: ['b_shop'] }, page, 'r_shop')).toBe(false);
  });

  it('never shows whose gift it was unless it is switched on', () => {
    expect(isOn(main, page, 'gift')).toBe(false);
    expect(isOn({ ...kept, show: ['gift'] }, page, 'gift')).toBe(true);
  });

  it('hides phone, mail and street everywhere with one word, whatever was switched on before', () => {
    const link = { ...main, show: ['facts/phone'], hide: [REACH] };
    for (const key of ['facts/phone', 'facts/mail', 'facts/place', REACH]) {
      expect(isOn(link, page, key)).toBe(false);
    }
    expect(isOn(link, page, 'facts/hours')).toBe(true);
    expect(isOn(kept, page, PRICES)).toBe(true);
    expect(isOn({ ...kept, hide: [PRICES] }, page, PRICES)).toBe(false);
  });

  it('names everything that is off', () => {
    expect(showsOf(main, page)).toEqual([]);
    expect(showsOf(switched(kept, { show: ['t_list'], hide: ['l_bread/i_rye'] }), page)).toEqual([
      'b_top',
      't_title',
      't_row',
      'facts/phone',
      'facts/mail',
      'links/u_1',
      'l_bread/i_rye',
      'l_bread/i_bun',
    ]);
  });

  it('puts a key on one side only', () => {
    const link = switched({ show: ['a'], hide: ['b'], news: 'hide' }, { show: ['b'], hide: ['a'] });
    expect(link).toEqual({ show: ['b'], hide: ['a'], news: 'hide' });
  });

  it('shows nothing on a private link that nobody has decided about, whole lists apart', () => {
    for (let seed = 1; seed <= 300; seed += 1) {
      const r = random(seed);
      const some = randomPage(r);
      const keys = keysOf(some);
      const link: Switches = {
        show: keys.filter(() => r.chance(0.3)),
        hide: [],
        news: 'hide',
      };
      const off = new Set(showsOf(link, some));
      for (const key of keys) {
        const isItem = /^[lt]_[^/]+\//.test(key);
        const isPlace = /^[br]_/.test(key);
        if (!isItem && !isPlace) expect(off.has(key)).toBe(!link.show.includes(key));
      }
    }
  });
});
