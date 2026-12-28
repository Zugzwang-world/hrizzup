import { emptyPage, type Page, PRICES, REACH, type Switches, switched } from '@hrizzup/page';
import { describe, expect, it } from 'vitest';
import { linkWords } from '@/content/words/studio-links.ts';
import {
  countOn,
  freshOn,
  linesOf,
  seenBy,
  startWith,
  switchBand,
  switchLine,
  switchThings,
  switchWord,
  type Turned,
  wordOn,
} from './shows.ts';

const thing = (id: string, band: string, is: string, fill: object = {}) =>
  ({ id, band, is, ver: 1, look: {}, fill }) as Page['things'][number];

const page: Page = {
  ...emptyPage('business', 'Mali Bakes'),
  facts: {
    phone: '+66 80 000 0000',
    mail: 'mali@example.com',
    hours: { zone: 'Asia/Bangkok', week: [] } as never,
  },
  lists: [
    {
      id: 'l_bread',
      name: 'Bread',
      items: [
        { id: 'i_rye', name: 'Rye', price: '80' },
        { id: 'i_bun', name: 'Bun' },
      ],
    } as never,
  ],
  bands: [
    { id: 'b_top', room: '', way: 'one' },
    { id: 'b_low', room: '', way: 'one' },
  ],
  things: [
    thing('t_title', 'b_top', 'own/title', { text: 'Bread' }),
    thing('t_words', 'b_top', 'own/words', { text: 'At seven' }),
    thing('t_list', 'b_low', 'own/list', { list: { $from: 'lists/l_bread' } }),
    thing('t_facts', 'b_low', 'own/facts'),
  ],
};
const fresh: Switches = { show: [], hide: [], news: 'hide' };
const put = (link: Switches, turned: Turned): Switches => switched(link, turned);
const shown = (link: Switches) => page.things.filter(seenBy(page, link).thing).map((one) => one.id);
const all = put(fresh, startWith(page, fresh, 'everything'));
const none = put(fresh, startWith(page, fresh, 'nothing'));

describe('what a link’s switches do', () => {
  it('begins with everything or with nothing', () => {
    expect(countOn(page, all)).toEqual({ shown: 4, all: 4, lines: 0 });
    expect(countOn(page, none)).toEqual({ shown: 0, all: 4, lines: 0 });
    expect(freshOn(page, all)).toEqual([]);
    expect(freshOn(page, fresh)).toHaveLength(4);
  });

  it('brings a part back with only the thing that was tapped', () => {
    const off = put(all, switchBand(page, all, 'b_top', false));
    expect(shown(off)).toEqual(['t_list', 't_facts']);
    const back = put(off, switchThings(page, off, ['t_words'], true));
    expect(shown(back)).toEqual(['t_words', 't_list', 't_facts']);
    expect(shown(put(off, switchBand(page, off, 'b_top', true)))).toHaveLength(4);
  });

  it('takes the thing with its last line, and brings it back with the first', () => {
    const list = page.things[2] as Page['things'][number];
    const [rye, bun] = linesOf(page, list).map((line) => line.key) as [string, string];
    const less = put(all, switchLine(page, all, list, rye, false));
    expect(shown(less)).toContain('t_list');
    // A line that is off is told as well: whoever hid it wants to read that it is hidden.
    expect(countOn(page, less)).toEqual({ shown: 4, all: 4, lines: 1 });
    expect([seenBy(page, less).isOn(rye), seenBy(page, less).isOn(bun)]).toEqual([false, true]);
    const gone = put(less, switchLine(page, less, list, bun, false));
    expect(shown(gone)).not.toContain('t_list');
    const back = put(gone, switchLine(page, gone, list, rye, true));
    const seen = seenBy(page, back);
    expect([seen.thing(list), seen.isOn(rye), seen.isOn(bun)]).toEqual([true, true, false]);
  });

  it('says a group is on only when something of it can be seen', () => {
    expect([wordOn(page, all, REACH), wordOn(page, all, PRICES)]).toEqual([true, true]);
    expect([wordOn(page, none, REACH), wordOn(page, none, PRICES)]).toEqual([false, false]);
  });

  it('brings the number and the mail to a link that shows nothing, and nothing beside them', () => {
    const link = put(none, switchWord(page, none, REACH, true));
    expect(shown(link)).toEqual(['t_facts']);
    const { isOn } = seenBy(page, link);
    expect(['facts/phone', 'facts/mail', 'facts/hours'].map(isOn)).toEqual([true, true, false]);
    expect(wordOn(page, link, REACH)).toBe(true);
    const off = put(link, switchWord(page, link, REACH, false));
    expect(wordOn(page, off, REACH)).toBe(false);
  });

  it('brings the list with the prices, and takes only the prices away again', () => {
    const link = put(none, switchWord(page, none, PRICES, true));
    expect(shown(link)).toEqual(['t_list']);
    const off = put(link, switchWord(page, link, PRICES, false));
    expect(shown(off)).toEqual(['t_list']);
    expect(wordOn(page, off, PRICES)).toBe(false);
  });
});

describe('what a link says it shows', () => {
  it('names what is off, things and lines', () => {
    const says = linkWords.shows;
    expect([says(4, 4), says(0, 4), says(1, 4)]).toEqual([
      'Shows everything',
      'Shows nothing yet',
      'Shows one thing',
    ]);
    expect(says(4, 4, 1)).toBe('Shows everything but one line');
    expect(says(3, 5, 2)).toBe('Shows everything but 2 things and 2 lines');
    expect(says(1, 4, 2)).toBe('Shows one thing, without 2 lines');
  });
});
