import type { Page } from '@hrizzup/page';
import { apply, land, shown } from '@hrizzup/page';
import { shelf } from '@hrizzup/shelf/all';
import { describe, expect, it } from 'vitest';
import { AI, type Carry, Diary, HAND, IDEA } from '../fixtures/diary.ts';
import type { Json, Op, PageLike } from '../page.ts';
import { Maker } from '../panel/panel.ts';
import { SHELF } from '../panel/shelf.ts';
import { digest } from './digest.ts';

const carry = apply as unknown as Carry;
const PHOTO = 'f_aaaaaaaaaaaaaaaa';
const asShown = (page: PageLike, hide: string[] = []): PageLike =>
  shown(page as unknown as Page, { show: [], hide, news: 'show' }, shelf) as unknown as PageLike;
const told = ({ page, steps }: Diary<PageLike>, more: { only?: string[]; hide?: string[] } = {}) =>
  digest(asShown(page, more.hide), {
    whole: page,
    off: more.hide ?? [],
    steps,
    mine: 0,
    shelf: SHELF,
    only: more.only,
  });
const by = (diary: Diary<PageLike>, more = {}) =>
  told(diary, more).things.map(({ in: put, next }) => (next ? `${put} ${next}` : put));

/** New ids for what `land` makes, the same each time. */
const ids = () => {
  let n = 0;
  return () => {
    n += 1;
    return `b_land${String(n).padStart(4, '0')}`;
  };
};
const landed = (diary: Diary<PageLike>, thing: object, where: Parameters<typeof land>[2]): Op[] =>
  land(diary.page as unknown as Page, thing as never, where, ids()) as Op[];

/** Seven lines of words in one part, and a picture in a part of its own below. */
function seven() {
  const make = new Maker('sev', { kind: 'person', name: 'Ina' });
  const words = Array.from({ length: 7 }, (_, i): [string, Json] => [
    'own/words',
    { text: `Line ${i}` },
  ]);
  make.band({}, ...words);
  make.band({}, ['own/picture', { picture: make.photo() }]);
  const diary = new Diary(make.page as PageLike, carry);
  const id = (i: number) => diary.page.things[i]?.id ?? '';
  return { diary, id, picture: diary.page.things[7] as PageLike['things'][number] };
}

describe('what one drag does to a part', () => {
  it('a thing dropped beside the second splits the part, and what lies below stays what it was', () => {
    const { diary, id, picture } = seven();
    expect(by(diary)).toEqual(Array(7).fill('other').fill('other other', 1).concat('other'));
    diary.do(HAND, landed(diary, picture, { beside: id(1), on: 'right' }));
    // The page now reads: one, then two beside each other, then the five that were pushed down.
    expect(told(diary).bands).toEqual(['one', 'side', 'one']);
    expect(by(diary)).toEqual([
      'other',
      ...['hand', 'hand hand'],
      ...['other', 'other other', 'other other', 'other other', 'other other'],
    ]);
    // What the hand changed is the thing it dragged, and not the five that had to be renumbered.
    expect(told(diary).own).toBe(1);
    expect(told(diary).opens).toBe('other');
  });

  it('the same for an AI’s column, and for something new brought in rather than moved', () => {
    const make = new Maker('col', { kind: 'person', name: 'Ina' });
    make.band({});
    const diary = new Diary(make.page as PageLike, carry);
    const column = Array.from({ length: 6 }, (_, i) => ({
      do: 'add' as const,
      in: 'things',
      one: {
        id: `t_col0000${i}`,
        band: make.page.bands[0]?.id ?? '',
        is: 'own/words',
        ver: 1,
        fill: { text: 'A line' },
        look: {},
      },
    }));
    diary.do(AI, column as Op[]);
    expect(by(diary).every((one) => one.startsWith('other'))).toBe(true);
    const picture = {
      id: 't_new00001',
      is: 'own/picture',
      ver: 1,
      fill: { picture: PHOTO },
      look: {},
      band: 'x',
    };
    diary.do(HAND, landed(diary, picture, { beside: 't_col00002', on: 'left' }));
    const now = told(diary);
    expect(now.things.filter((one) => one.in === 'hand')).toHaveLength(2);
    expect(now.things.filter((one) => one.next === 'hand')).toHaveLength(1);
    expect(now.own).toBe(1);
  });

  it('a part split off another keeps who gave it its way, whoever made the split', () => {
    const { diary, id } = seven();
    const home = diary.page.bands[0]?.id ?? '';
    diary.do(HAND, [{ do: 'set', at: `bands/${home}/way`, to: 'list' }]);
    expect(
      told(diary)
        .things.slice(0, 7)
        .map((one) => one.in),
    ).toEqual(Array(7).fill('hand'));
    const fresh = {
      id: 't_new00001',
      is: 'own/words',
      ver: 1,
      fill: { text: 'New' },
      look: {},
      band: home,
    };
    diary.do(IDEA, landed(diary, fresh, { beside: id(2), on: 'left' }));
    // Our idea put one thing into a row, and the owner's list is still theirs above and below it.
    expect(told(diary).bands.slice(0, 3)).toEqual(['list', 'side', 'list']);
    expect(told(diary).things.map((one) => one.in)).toEqual([
      ...['hand', 'hand'],
      ...['idea', 'idea'],
      ...Array(4).fill('hand'),
      'other',
    ]);
  });
});

describe('a page and its steps that disagree', () => {
  it('tells nobody’s work of a thing that stands somewhere else than the steps put it', () => {
    const { diary, id, picture } = seven();
    const before = structuredClone(diary.page);
    diary.do(HAND, landed(diary, picture, { beside: id(1), on: 'right' }));
    // Shown as it was before the drag, with the drag still in its steps: nothing of the replay is true of it.
    const page = before as PageLike;
    const now = digest(asShown(page), {
      whole: page,
      off: [],
      steps: diary.steps,
      mine: 0,
      shelf: SHELF,
    });
    expect(now.things.map((one) => one.in)).toEqual(Array(8).fill('other'));
    expect(now.things.map((one) => one.next).filter((one) => one === 'hand')).toHaveLength(0);
  });
});

describe('what is taken away', () => {
  /** A picture, a title and words that the owner put after the title. */
  function stack() {
    const make = new Maker('stk', { kind: 'person', name: 'Ina' });
    make.band({}, ['own/picture', { picture: make.photo() }], ['own/title', { text: 'Ina' }]);
    const diary = new Diary(make.page as PageLike, carry);
    const [picture, title] = diary.page.things;
    const words = {
      id: 't_words001',
      band: diary.page.bands[0]?.id,
      is: 'own/words',
      ver: 1,
      fill: { text: 'Hi' },
      look: {},
    };
    diary.do(HAND, [{ do: 'add', in: 'things', one: words, after: title?.id }]);
    return { diary, picture, title, words };
  }

  it('what an AI, our idea or a hidden thing takes away is not the owner’s hand', () => {
    for (const [who, said] of [
      [AI, 'other'],
      [IDEA, 'idea'],
      [HAND, 'hand'],
    ] as const) {
      const { diary, title } = stack();
      expect(told(diary).things.map((one) => one.next)).toEqual([undefined, 'other', 'hand']);
      diary.do(who, [{ do: 'drop', in: 'things', id: title?.id ?? '' }]);
      // Picture beside words: made by whoever dropped the title between them.
      expect(told(diary).things.map((one) => one.next)).toEqual([undefined, said]);
    }
    const { diary, title } = stack();
    expect(told(diary, { hide: [title?.id ?? ''] }).things.map((one) => one.next)).toEqual([
      undefined,
      'other',
    ]);
  });

  it('the same for what opens the page', () => {
    const { diary, picture } = stack();
    const words = diary.page.things[2];
    // The owner put the words first; an AI takes the picture and the title away; now words open the page.
    diary.do(HAND, [{ do: 'move', in: 'things', id: words?.id ?? '', after: null }]);
    expect(told(diary).opens).toBe('hand');
    diary.do(AI, [{ do: 'move', in: 'things', id: words?.id ?? '', after: picture?.id ?? '' }]);
    expect(told(diary).opens).toBe('other');
    diary.do(HAND, [{ do: 'drop', in: 'things', id: picture?.id ?? '' }]);
    expect(told(diary).things[0]?.is).toBe('words');
    expect(told(diary).opens).toBe('hand');
    // A link that hides what stands first shows what comes next, and nobody opened with that.
    expect(told(diary, { hide: [words?.id ?? ''] }).opens).toBe('other');
  });
});

describe('a remix put down in one step', () => {
  it('is the placer’s arrangement beside the page, and the maker’s among its own things', () => {
    const make = new Maker('rem', { kind: 'person', name: 'Ina' });
    make.band({}, ['own/title', { text: 'Ina' }], ['own/words', { text: 'Hello' }]);
    const diary = new Diary(make.page as PageLike, carry);
    const home = diary.page.bands[0]?.id ?? '';
    const from = { remix: 'r_one00001', by: 'u_maker001' };
    const thing = (n: number, band: string) => ({
      id: `t_rem0000${n}`,
      band,
      is: 'own/picture',
      ver: 1,
      fill: { picture: PHOTO },
      look: {},
      from,
    });
    const second = { id: 'b_remix001', room: '', way: 'grid' as const };
    diary.do(HAND, [
      { do: 'add', in: 'things', one: thing(1, home), after: diary.page.things[0]?.id ?? '' },
      { do: 'add', in: 'things', one: thing(2, home), after: 't_rem00001' },
      { do: 'add', in: 'bands', one: second, after: home },
      { do: 'add', in: 'things', one: thing(3, second.id), after: null },
      { do: 'add', in: 'things', one: thing(4, second.id), after: 't_rem00003' },
    ] as Op[]);
    const one = told(diary);
    // Title, remix, remix, words: the remix beside the title is the placer's, the two beside each other aren't.
    expect(one.things.map((x) => x.next)).toEqual([
      undefined,
      'hand',
      'other',
      'hand',
      undefined,
      'other',
    ]);
    // The part the remix brought and its way are the maker's; the part it was put into is the owner's.
    expect(one.things.map((x) => x.in)).toEqual([
      'other',
      'hand',
      'hand',
      'other',
      'other',
      'other',
    ]);
    expect(one.bands).toEqual(['one', 'grid']);
    // One thing alone is no arrangement.
    const alone = new Diary(make.page as PageLike, carry);
    alone.do(HAND, [
      { do: 'add', in: 'bands', one: second, after: home },
      { do: 'add', in: 'things', one: thing(3, second.id), after: null },
    ] as Op[]);
    expect(told(alone).things[2]).toMatchObject({ in: 'hand' });
  });
});

describe('what a digest leaves out', () => {
  it('a loose sheet has no neighbours', () => {
    const make = new Maker('fre', { kind: 'person', name: 'Ina' });
    make.band({ way: 'free' }, ['own/words', { text: 'a' }], ['own/words', { text: 'b' }]);
    make.band({}, ['own/words', { text: 'c' }], ['own/words', { text: 'd' }]);
    const diary = new Diary(make.page as PageLike, carry);
    diary.do(HAND, [{ do: 'move', in: 'things', id: diary.page.things[1]?.id ?? '', after: null }]);
    expect(told(diary).things.map((one) => one.next)).toEqual([
      undefined,
      undefined,
      undefined,
      'other',
    ]);
  });

  it('what somebody loves or believes leaves no trace, not even a shorter list', () => {
    const make = (line: string) => {
      const page = new Maker('lif', { kind: 'person', name: 'Ina', line });
      page.band({}, ['own/words', { text: 'Chess and records' }]);
      return page.page;
    };
    const life = (line: string) =>
      digest(make(line), { whole: make(line), off: [], steps: [], mine: 0, shelf: SHELF }).life;
    // Love and luck would come second and third, and leave the list of what is told shorter.
    const plain = life('Bread, chess');
    expect(plain).toHaveLength(3);
    expect(life('Wedding, tarot, bread, chess')).toEqual(plain);
  });
});

describe('who poured a list', () => {
  /** A list poured by the first step, a second list nobody poured, and our idea pouring the second. */
  function poured() {
    const make = new Maker('pou', { kind: 'person', name: 'Ina' });
    const nights = make.list('Nights', [['The cellar', { when: '2027-02-01' }]]);
    const spare = make.list('Spare', [['Rye', { price: '4' }]]);
    make.band({}, ['own/list', nights]);
    const diary = new Diary(make.page as PageLike, carry);
    const thing = diary.page.things[0] as PageLike['things'][number];
    diary.do(IDEA, [{ do: 'set', at: `things/${thing.id}/fill`, to: spare }]);
    return { diary, thing, nights, spare };
  }
  const pour = (diary: Diary<PageLike>) => told(diary).things[0]?.pour;

  it('is not changed by a rewrite of the whole fill that keeps the same list in it', () => {
    const { diary, thing, spare } = poured();
    expect(pour(diary)).toBe('idea');
    const again = { ...(spare as Record<string, Json>), title: 'Rye and the rest' };
    diary.do(HAND, [{ do: 'set', at: `things/${thing.id}/fill`, to: again }]);
    expect(pour(diary)).toBe('idea');
  });

  it('is theirs when what is poured is another list', () => {
    const { diary, thing, nights } = poured();
    diary.do(HAND, [{ do: 'set', at: `things/${thing.id}/fill`, to: nights }]);
    expect(pour(diary)).toBe('hand');
    expect(told(diary).things[0]?.list).toBe('dated');
  });
});
