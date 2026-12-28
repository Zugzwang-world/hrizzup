import { chance } from '@hrizzup/letters';
import { apply, newStops, same } from '@hrizzup/page';
import { shelf as elements } from '@hrizzup/shelf/all';
import { describe, expect, it } from 'vitest';
import { applied } from './apply.ts';
import { between } from './between.ts';
import { lch } from './colour.ts';
import { dress } from './dress.ts';
import { bakery, empty, musician, shelf } from './fixtures/pages.ts';
import { unsound } from './fixtures/sound.ts';
import { TEN } from './fixtures/ten.ts';
import { weekIn } from './hours.ts';
import { type MovesAs, moves, several } from './moves.ts';
import type { Page } from './page.ts';
import type { Shelf } from './record.ts';
import { flatSchema, moveSchema, readMove, type SaidMove, tidy, WORDS } from './vocabulary.ts';
import { whereIn } from './where.ts';

const go = (page: Page, move: unknown, as: MovesAs = {}) => {
  const read = readMove(move);
  if ('no' in read) throw new Error(read.no);
  const answer = moves(page, shelf, read.ok, { seed: 'test', ...as });
  return { answer, page: answer.ok ? applied(page, answer.ops) : page };
};
/** Does it and expects it to be done, on a page that is still sound. */
const done = (page: Page, move: unknown, as: MovesAs = {}) => {
  const got = go(page, move, as);
  if (!got.answer.ok) throw new Error(got.answer.says);
  expect(unsound(got.page, shelf)).toEqual([]);
  // every step can be sent as it is: nothing in it is undefined
  expect(JSON.parse(JSON.stringify(got.answer.ops))).toStrictEqual(got.answer.ops);
  expect(got.answer.says.length).toBeGreaterThan(3);
  expect([...got.answer.says].length).toBeLessThanOrEqual(80);
  return { ...got.answer, page: got.page };
};
const refused = (page: Page, move: unknown, as: MovesAs = {}) => {
  const { answer } = go(page, move, as);
  if (answer.ok) throw new Error(`it did it: ${answer.says}`);
  return answer;
};
const order = (page: Page, room = '') =>
  page.bands
    .filter((band) => band.room === room)
    .map((band) => page.things.filter((one) => one.band === band.id).map((one) => one.id));
const thing = (page: Page, id: string) => page.things.find((one) => one.id === id);

describe('the pages of the tests', () => {
  it('are sound themselves', () => {
    for (const page of [bakery, musician, empty]) expect(unsound(page, shelf)).toEqual([]);
  });
});

describe('between', () => {
  it('names only what became different', () => {
    const next = structuredClone(bakery);
    next.name = 'Another';
    next.things.splice(0, 0, next.things.splice(3, 1)[0] as Page['things'][number]);
    (next.lists[0] as Page['lists'][number]).items.splice(1, 1);
    const ops = between(bakery, next);
    expect(ops).toHaveLength(3);
    expect(applied(bakery, ops)).toEqual(next);
    expect(between(bakery, bakery)).toEqual([]);
  });

  it('finds its way between any two orders with the fewest steps', () => {
    for (let n = 0; n < 200; n++) {
      const next = structuredClone(musician);
      next.things.sort(
        (a, b) =>
          chance(n, a.id.length + a.id.charCodeAt(3), 1) -
          chance(n, b.id.length + b.id.charCodeAt(3), 1),
      );
      if (n % 3 === 0) next.things.splice(n % 5, 2);
      if (n % 4 === 0)
        next.things.splice(n % 6, 0, {
          ...(musician.things[0] as Page['things'][number]),
          id: `t_new00000${n}`,
        });
      const ops = between(musician, next);
      expect(applied(musician, ops)).toEqual(next);
    }
  });
});

describe('what people say about places', () => {
  it('is understood', () => {
    expect(whereIn('above the menu')).toEqual({ by: 'above', what: 'the menu' });
    expect(whereIn('Beside t_photo000, on the left')).toEqual({
      by: 'beside',
      what: 't_photo000',
      side: 'left',
    });
    expect(whereIn('at the top, full width')).toEqual({
      by: 'first',
      what: undefined,
      width: 'full',
    });
    expect(whereIn('first')?.by).toBe('first');
    expect(whereIn('half on the photo and turned a little')).toMatchObject({
      by: 'on',
      what: 'the photo',
      turn: 4,
    });
    expect(whereIn('half')).toEqual({ width: 'half' });
    expect(whereIn('a bit bigger')).toEqual({ size: 'bigger' });
    expect(whereIn('somewhere nice')).toBeUndefined();
  });
});

describe('place', () => {
  it('puts something above another thing', () => {
    const { page, says } = done(bakery, { do: 'place', on: 'the photo', where: 'above the words' });
    expect(order(page)[0]).toEqual(['t_title000', 't_photo000', 't_words000']);
    expect(says).toBe('Moved the picture above the words');
  });

  it('gives two things that stood under each other a part of their own when one goes beside the other', () => {
    const { page } = done(bakery, { do: 'place', on: 't_menu0000', where: 'beside t_words000' });
    expect(order(page)).toEqual([
      ['t_title000'],
      ['t_words000', 't_menu0000'],
      ['t_photo000', 't_hours000'],
    ]);
    const band = page.bands.find((one) => one.id === thing(page, 't_menu0000')?.band);
    expect(band).toMatchObject({ way: 'side', wide: 2 });
  });

  it('knows left, first, last, full width and half', () => {
    expect(
      order(done(bakery, { do: 'place', on: 't_hours000', where: 'left of t_photo000' }).page)[2],
    ).toEqual(['t_hours000', 't_photo000']);
    expect(
      order(done(bakery, { do: 'place', on: 't_menu0000', where: 'first' }).page)[0]?.[0],
    ).toBe('t_menu0000');
    expect(
      order(done(bakery, { do: 'place', on: 't_title000', where: 'last' }).page).at(-1),
    ).toEqual(['t_title000']);
    const wide = done(bakery, { do: 'place', on: 't_photo000', where: 'full width' }).page;
    expect(wide.bands.find((one) => one.id === thing(wide, 't_photo000')?.band)).toMatchObject({
      way: 'one',
      edge: 'window',
    });
    const half = done(bakery, { do: 'place', on: 't_title000', where: 'half' }).page;
    expect(half.bands.find((one) => one.id === thing(half, 't_title000')?.band)?.way).toBe('side');
  });

  it('lets things lie on each other, in a loose part of their own', () => {
    const { page } = done(bakery, { do: 'place', on: 't_words000', where: 'half on the photo' });
    const words = thing(page, 't_words000');
    expect(page.bands.find((one) => one.id === words?.band)?.way).toBe('free');
    expect(words?.band).toBe(thing(page, 't_photo000')?.band);
    expect(words?.at?.phone.r).not.toBe(0);
  });

  it('turns and grows only what lies loose', () => {
    const turned = done(musician, {
      do: 'place',
      on: 't_cut00000',
      where: 'bigger, turned a little',
    }).page;
    expect(thing(turned, 't_cut00000')?.at?.phone.w).toBeGreaterThan(300);
    expect(thing(turned, 't_cut00000')?.at?.phone.r).toBe(8);
    expect(
      refused(bakery, { do: 'place', on: 't_photo000', where: 'turned a little' }).says,
    ).toContain('loose');
  });

  it('says what there is when it can’t find something', () => {
    const { why, says } = refused(bakery, { do: 'place', on: 'the piano', where: 'first' });
    expect(why).toBe('gone');
    expect(says).toContain('t_title000');
  });
});

describe('put, own, swap and pour', () => {
  it('puts an element where it belongs, filled', () => {
    const { page, made } = done(bakery, {
      do: 'put',
      what: 'example/frame',
      where: 'beside the menu',
      fill: { photo: 'f_ovendoor22000000', under: 'Four in the morning' },
    });
    const one = thing(page, made[0] as string);
    expect(one).toMatchObject({
      is: 'example/frame',
      ver: 1,
      fill: { under: 'Four in the morning' },
    });
    expect(one?.band).toBe(thing(page, 't_menu0000')?.band);
  });

  it('leaves no trace of the way it took', () => {
    const { ops } = done(bakery, {
      do: 'own',
      what: 'title',
      text: 'Rye',
      where: 'above t_words000',
    });
    expect(ops).toHaveLength(1);
    expect(ops[0]).toMatchObject({ do: 'add', in: 'things', after: 't_title000' });
  });

  it('starts an empty page', () => {
    const { page } = done(empty, { do: 'own', what: 'title', text: 'Hello' });
    expect(order(page)).toHaveLength(1);
  });

  it('keeps list, words and pictures when something becomes something else', () => {
    const list = done(bakery, { do: 'swap', on: 'the menu', what: 'list' });
    expect(thing(list.page, 't_menu0000')).toMatchObject({
      is: 'own/list',
      fill: { items: { $from: 'lists/l_bread', as: 'own' }, title: 'Today' },
      from: { by: 'example' },
    });
    const back = done(list.page, { do: 'swap', on: 't_menu0000', what: 'example/board' });
    expect(thing(back.page, 't_menu0000')?.fill).toEqual(thing(bakery, 't_menu0000')?.fill);
    const frame = done(bakery, { do: 'swap', on: 't_photo000', what: 'example/frame' });
    expect(thing(frame.page, 't_photo000')?.fill).toEqual({
      photo: 'f_ovendoor22000000',
      under: 'The oven door',
    });
  });

  it('says what found no place', () => {
    const { note } = done(bakery, { do: 'swap', on: 't_words000', what: 'example/board' });
    expect(note).toContain('We bake what we would eat');
    expect(note).toContain('words/slate');
  });

  it('pours only what fits', () => {
    expect(done(bakery, { do: 'pour', from: 'Bread', on: 't_menu0000' }).note).toContain('already');
    expect(refused(bakery, { do: 'pour', from: 'l_bread', on: 't_photo000' }).says).toContain(
      'no place for a list',
    );
    const dates = done(musician, { do: 'swap', on: 't_dates000', what: 'list' }).page;
    expect(
      done(dates, { do: 'swap', on: 't_dates000', what: 'example/dates' }).note,
    ).toBeUndefined();
    const photo = done(bakery, { do: 'pour', from: 'f_whiteloaf1000000', on: 't_photo000' }).page;
    expect(thing(photo, 't_photo000')?.fill).toMatchObject({ picture: 'f_whiteloaf1000000' });
    const name = done(bakery, { do: 'pour', from: 'line', on: 't_words000' }).page;
    expect(thing(name, 't_words000')?.fill).toEqual({ text: { $from: 'line' } });
  });

  it('takes no element that waits, none that isn’t there, and no file that isn’t theirs', () => {
    expect(refused(bakery, { do: 'put', what: 'example/guestbook' }).why).toBe('locked');
    expect(refused(bakery, { do: 'put', what: 'example/nothing' }).why).toBe('gone');
    expect(
      refused(
        bakery,
        { do: 'own', what: 'picture', from: 'f_somebodys0000000' },
        { files: ['f_ovendoor22000000'] },
      ).why,
    ).toBe('gone');
    expect(
      refused(bakery, { do: 'own', what: 'picture', from: 'https://example.com/a.jpg' }).ok,
    ).toBe(false);
  });
});

describe('words', () => {
  it('go into the place that matters most', () => {
    expect(
      thing(
        done(bakery, { do: 'words', on: 't_menu0000', to: 'Out of the oven' }).page,
        't_menu0000',
      )?.fill,
    ).toMatchObject({ words: { slate: 'Out of the oven' } });
  });
  it('change the name when a title shows the name', () => {
    const { page, note } = done(
      bakery,
      { do: 'words', on: 'the title', to: 'Example & Daughter' },
      { by: 'hand' },
    );
    expect(page.name).toBe('Example & Daughter');
    expect(note).toContain('everywhere');
  });
  it('stand on the back, and go away again', () => {
    const { page } = done(bakery, {
      do: 'words',
      on: 't_photo000',
      field: 'back',
      to: 'Built in 1962',
    });
    expect(thing(page, 't_photo000')?.back).toEqual({ words: 'Built in 1962' });
    expect(
      thing(
        done(page, { do: 'words', on: 't_photo000', field: 'back', to: ' ' }).page,
        't_photo000',
      )?.back,
    ).toBeUndefined();
  });
  it('are told when they are too long, or when a list has them', () => {
    expect(refused(bakery, { do: 'words', on: 't_menu0000', to: 'x'.repeat(50) }).says).toContain(
      '34',
    );
    expect(
      refused(bakery, { do: 'words', on: 't_menu0000', field: 'board', to: 'Rye' }).says,
    ).toBeTruthy();
  });
  it('change one word of a song that came from the facts', () => {
    const { page } = done(musician, {
      do: 'words',
      on: 't_song0000',
      field: 'why',
      to: 'The first I wrote',
    });
    expect(thing(page, 't_song0000')?.fill).toStrictEqual({
      link: { $from: 'facts/song/link' },
      title: { $from: 'facts/song/title' },
      by: { $from: 'facts/song/by' },
      cover: { $from: 'facts/song/cover' },
      why: 'The first I wrote',
    });
    const other = done(page, {
      do: 'fact',
      fact: 'song',
      to: { link: 'https://example.com/b', title: 'B' },
      said: 'B now',
    });
    expect(thing(other.page, 't_song0000')?.fill).toStrictEqual({
      link: { $from: 'facts/song/link' },
      title: { $from: 'facts/song/title' },
      why: 'The first I wrote',
    });
  });
});

describe('what could be sent to it', () => {
  it('reaches nothing but the page, and only what fits', () => {
    const bad = done(bakery, {
      do: 'words',
      on: 'page',
      field: 'line',
      to: 'javascript:alert(1)',
      said: 'write this under my name',
    }).page;
    expect(
      refused(bad, { do: 'own', what: 'link', fill: { to: { $from: 'line' }, says: 'Menu' } }).ok,
    ).toBe(false);
    const link = done(bad, {
      do: 'own',
      what: 'link',
      fill: { to: 'https://example.com', says: 'Menu' },
      where: 'first',
    });
    expect(refused(link.page, { do: 'pour', from: 'line', on: link.made[0], as: 'to' }).ok).toBe(
      false,
    );
    expect(
      refused(bakery, { do: 'words', on: 't_photo000', field: 'picture', to: { $from: 'name' } })
        .ok,
    ).toBe(false);
    expect(
      refused(bakery, { do: 'look', on: 't_menu0000', set: { chalk: { $from: 'line' } } }).ok,
    ).toBe(false);
    for (const from of [
      'lists/l_nothing',
      'facts/constructor',
      'lists/l_bread',
      '__proto__',
      'facts/place',
    ]) {
      expect(
        refused(bakery, { do: 'words', on: 't_title000', to: { $from: from, as: 'zzz' } }).ok,
      ).toBe(false);
      expect(refused(bakery, { do: 'words', on: 't_words000', to: { $from: from } }).ok).toBe(
        false,
      );
    }
    // an entry of a list that isn't there
    const day = done(bakery, { do: 'swap', on: 't_title000', what: 'day' }).page;
    const into = { do: 'pour', on: 't_title000', from: 'name', as: 'pictures/p1/says' };
    expect(refused(day, into).why).toBe('gone');
    expect(
      refused(bakery, { do: 'own', what: 'words', fill: { __proto__: null, constructor: 'x' } }).ok,
    ).toBe(false);
  });
  it('never turns a list into something else', () => {
    expect(
      done(musician, {
        do: 'pour',
        on: 't_pics0000',
        from: 'name',
        as: 'pictures/p1/says',
      }).page.things.find((one) => one.id === 't_pics0000')?.fill,
    ).toStrictEqual({
      pictures: [
        { id: 'p1', picture: 'f_stageone10000000', says: { $from: 'name' } },
        { id: 'p2', picture: 'f_stagetwo20000000' },
      ],
    });
    expect(
      refused(bakery, { do: 'words', on: 't_menu0000', field: 'board/i_rye/name', to: 'Rye bread' })
        .says,
    ).toContain('"on":"i_rye"');
    expect(
      refused(musician, { do: 'words', on: 't_links000', field: 'links/k_1/says', to: 'Here' })
        .says,
    ).toContain('fact');
    expect(
      refused(musician, { do: 'words', on: 't_pics0000', field: 'pictures/p9/says', to: 'Hi' }).why,
    ).toBe('gone');
    const quiet = done(musician, {
      do: 'words',
      on: 't_pics0000',
      field: 'pictures/p1/says',
      to: '',
    }).page;
    expect(thing(quiet, 't_pics0000')?.fill).toMatchObject({
      pictures: [{ id: 'p1', picture: 'f_stageone10000000' }, { id: 'p2' }],
    });
  });
  it('is never too much for one step or one page', () => {
    const path = Array.from({ length: 1400 }, (_, n) => (n * 7) % 1000).join(' ');
    expect(refused(bakery, { do: 'draw', lines: Array(60).fill({ path }) }).why).toBe('full');
    let page = bakery;
    let last = '';
    for (let n = 0; n < 8 && !last; n++) {
      const { answer, page: next } = go(
        page,
        { do: 'draw', lines: Array(10).fill({ path }) },
        { seed: `d${n}` },
      );
      if (answer.ok) page = next;
      else last = answer.why;
    }
    expect(last).toBe('full');
  });
  it('is answered at once, however strange', () => {
    const start = performance.now();
    weekIn(`mon${'totue'.repeat(50)}1`);
    go(bakery, { do: 'words', on: 't_words000', to: ' '.repeat(60_000) });
    go(bakery, { do: 'fact', fact: 'loves', to: ' '.repeat(60_000), said: 'much' });
    whereIn(`beside ${'a '.repeat(80)}`);
    expect(performance.now() - start).toBeLessThan(200);
  });
});

describe('what is lost', () => {
  it('is told, whatever it was', () => {
    expect(done(bakery, { do: 'swap', on: 't_words000', what: 'pictures' }).note).toContain(
      'We bake what we would eat',
    );
    const link = done(bakery, {
      do: 'own',
      what: 'link',
      fill: { to: 'https://example.com/a', says: 'Here' },
      where: 'first',
    });
    expect(done(link.page, { do: 'swap', on: link.made[0], what: 'title' }).note).toContain(
      'https://example.com/a',
    );
    const draw = done(bakery, { do: 'draw', lines: [{ path: '1 2 300 400' }], shows: 'a loaf' });
    const words = done(draw.page, { do: 'swap', on: draw.made[0], what: 'words' });
    expect(thing(words.page, draw.made[0] as string)?.fill).toEqual({ text: 'a loaf' });
    expect(words.note).toContain('the drawing');
    expect(done(musician, { do: 'swap', on: 't_dates000', what: 'words' }).note).toContain('Dates');
  });
  it('counts what doesn’t fit into the sentence', () => {
    const fill = {
      pictures: Array.from({ length: 12 }, (_, n) => ({
        picture: `f_photo${String(n).padStart(11, '0')}`,
        says: `Line number ${n}`,
      })),
    };
    const album = done(bakery, { do: 'own', what: 'pictures', fill, where: 'first' });
    const shown = thing(album.page, album.made[0] as string)?.fill as Record<string, unknown>;
    const ids = (shown.pictures as { id: string }[]).map((one) => one.id);
    expect(new Set(ids).size).toBe(12);
    expect(done(album.page, { do: 'swap', on: album.made[0], what: 'title' }).note).toMatch(
      /and \d+ more\.$|and \d+ more\. /,
    );
  });
  it('takes the words above a part along with its only thing, or says that they went', () => {
    const last = done(musician, { do: 'place', on: 't_dates000', where: 'last' });
    expect(last.page.bands.at(-1)?.title).toBe('Soon');
    expect(
      done(musician, { do: 'place', on: 't_dates000', where: 'below t_links000' }).page.bands.some(
        (one) => one.title === 'Soon',
      ),
    ).toBe(true);
    expect(
      done(musician, { do: 'place', on: 't_dates000', where: 'beside t_links000' }).note,
    ).toContain('Soon');
  });
  it('leaves an entry in its list while it stands somewhere by itself', () => {
    const { page } = done(bakery, { do: 'piece', on: 't_menu0000', take: 'White loaf' });
    expect(refused(page, { do: 'list', on: 'l_bread', drop: ['White loaf'] }).says).toContain(
      'White loaf',
    );
    done(page, { do: 'list', on: 'l_bread', drop: ['Rye'] });
    expect(refused(bakery, { do: 'list', on: 'l_bread', drop: [' '] }).ok).toBe(false);
  });
  it('tells what an old address had', () => {
    expect(
      done(bakery, {
        do: 'fact',
        fact: 'place',
        to: 'Other Street 3',
        said: 'we moved to Other Street 3',
      }).note,
    ).toContain('Exampletown');
  });
});

describe('what is put aside', () => {
  it('can come back, whatever it was', () => {
    const { page, says } = done(bakery, { do: 'away', on: 'r_story', keep: true });
    expect(says).toBe('Put the page “Our story” aside');
    expect(page.rooms).toEqual(bakery.rooms);
    expect(page.things).toEqual(bakery.things);
    expect(page.bands.filter((one) => one.room === 'r_story').every((one) => one.hidden)).toBe(
      true,
    );
    expect(done(page, { do: 'room', on: 'r_story' }).page).toEqual(bakery);
    expect(refused(bakery, { do: 'away', on: 'l_bread', keep: true }).says).toContain('list');
  });

  it('gives a further page an address that a site can have, whatever its name', () => {
    const wordOf = (name: string) => done(bakery, { do: 'room', name }).page.rooms.at(-1)?.word;
    expect(['The oven', '2026', 'Met', 'ขนมปัง'].map(wordOf)).toEqual([
      'the-oven',
      'page-2026',
      'met-page',
      'page',
    ]);
  });
  it('doesn’t swallow what is put on the page or moved', () => {
    const top = done(bakery, { do: 'away', on: 'b_top', keep: true }).page;
    const first = done(top, { do: 'place', on: 't_photo000', where: 'first' }).page;
    const home = first.bands.find((one) => one.id === thing(first, 't_photo000')?.band);
    expect(home?.hidden).toBeUndefined();
    const foot = bakery.bands.filter((one) => one.room === '').at(-1)?.id;
    const last = done(bakery, { do: 'away', on: foot, keep: true }).page;
    const own = done(last, { do: 'own', what: 'words', text: 'Here I am' });
    const at = thing(own.page, own.made[0] as string)?.band;
    expect(own.page.bands.find((one) => one.id === at)?.hidden).toBeUndefined();
    const aside = done(musician, { do: 'away', on: 'b_dates', keep: true }).page;
    expect(refused(aside, { do: 'place', on: 't_core0000', where: 'in b_dates' }).says).toContain(
      'aside',
    );
    expect(refused(aside, { do: 'band', on: 'b_dates', with: ['t_core0000'] }).says).toContain(
      'aside',
    );
    const menu = done(bakery, { do: 'away', on: 't_menu0000', keep: true }).page;
    const again = done(menu, { do: 'place', on: 't_menu0000', where: 'half' }).page;
    expect(thing(again, 't_menu0000')?.hidden).toBeUndefined();
  });
});

describe('what shows a fact', () => {
  const said = 'as they told me';
  it('is empty when the fact goes, and that is told', () => {
    const city = done(bakery, { do: 'words', on: 't_words000', to: { $from: 'facts/place/city' } });
    const moved = done(city.page, { do: 'fact', fact: 'place', to: 'Other Street 1', said });
    expect(thing(moved.page, 't_words000')?.fill).toEqual({});
    expect(moved.note).toContain('The words showed the city');
    const loves = done(bakery, { do: 'fact', fact: 'loves', to: 'chess, tea', said }).page;
    const tea = done(loves, { do: 'words', on: 't_words000', to: { $from: 'facts/loves/1' } }).page;
    expect(done(tea, { do: 'fact', fact: 'loves', to: 'chess', said }).note).toContain('any more');
  });
  it('stays joined when it grows, and that is told', () => {
    const joined = done(bakery, { do: 'pour', from: 'name', on: 't_menu0000' }).page;
    const to = 'The Example Bakery and Coffee House';
    const { page, note } = done(joined, { do: 'fact', fact: 'name', to, said });
    expect(JSON.stringify(thing(page, 't_menu0000')?.fill)).toContain('"$from":"name"');
    expect(note).toContain('at most 34 letters');
  });
  it('takes along only what there is room for', () => {
    const change = [{ on: 'i_seeds', note: 'Seven '.repeat(41).trim() }];
    const long = done(bakery, { do: 'list', on: 'l_bread', change, said }).page;
    const own = done(long, { do: 'piece', on: 't_menu0000', take: 'Seven' });
    expect(Object.keys(thing(own.page, own.made[0] as string)?.fill as object)).toEqual(['text']);
    expect(own.note).toContain('too long');
  });
  it('keeps the song when something is written beside it', () => {
    const { page } = done(musician, { do: 'pour', from: 'name', on: 't_song0000', as: 'why' });
    expect(thing(page, 't_song0000')?.fill).toMatchObject({
      link: { $from: 'facts/song/link' },
      title: { $from: 'facts/song/title' },
      why: { $from: 'name' },
    });
    const other = { do: 'swap', on: 't_song0000', what: 'own/player', fill: { title: 'zz' } };
    expect(refused(musician, other).says).toContain('facts/song');
  });
});

describe('what a part looks like afterwards', () => {
  it('is never nothing at all', () => {
    expect(refused(bakery, { do: 'band', title: ' ' }).ok).toBe(false);
    const words = done(bakery, { do: 'band', title: 'Soon' });
    const gone = done(words.page, { do: 'words', on: words.made[0], to: '' });
    expect(gone.page.bands).toEqual(bakery.bands);
    expect(gone.on).toBeUndefined();
  });
  it('keeps strips whole and loose sheets tall enough', () => {
    const strip = done(musician, { do: 'band', on: 't_pics0000', way: 'strip' }).page;
    if (strip.things.filter((one) => one.band === thing(strip, 't_pics0000')?.band).length > 1)
      expect(refused(strip, { do: 'place', on: 't_pics0000', where: 'half' }).says).toContain(
        'strip',
      );
    const wall = done(musician, {
      do: 'band',
      on: 'b_wall',
      with: ['t_links000', 't_pics0000', 't_dates000'],
    });
    const low = wall.page.things
      .filter((one) => one.band === 'b_wall')
      .map((one) => (one.at?.phone.y ?? 0) + (one.at?.phone.h ?? 0));
    expect(wall.page.bands.find((one) => one.id === 'b_wall')?.tall).toBeGreaterThanOrEqual(
      Math.max(...low),
    );
  });
  it('is where they said, by any name', () => {
    const story = done(bakery, {
      do: 'place',
      on: 't_story000',
      where: 'at the top of the menu',
    }).page;
    expect(thing(story, 't_story000')?.band).toBe(thing(story, 't_menu0000')?.band);
    const it = done(
      bakery,
      { do: 'place', on: 't_photo000', where: 'above it' },
      { it: 't_menu0000' },
    );
    expect(it.says).toContain('above The board');
  });
  it('has no columns left over, no loose places, no height', () => {
    const one = done(musician, { do: 'band', with: ['t_links000'], way: 'free' });
    const screen = done(one.page, { do: 'place', on: 't_links000', where: 'full screen' }).page;
    expect(thing(screen, 't_links000')?.at).toBeUndefined();
    const third = done(bakery, { do: 'place', on: 't_photo000', where: 'a third' }).page;
    expect([thing(third, 't_photo000')?.span, thing(third, 't_hours000')?.span]).toEqual([1, 2]);
    expect(refused(bakery, { do: 'band', on: 'b_foot', way: 'strip', wide: 3 }).ok).toBe(false);
    const alone = done(bakery, { do: 'place', on: 't_photo000', where: 'last, full width' }).page;
    expect(alone.bands.find((band) => band.id === 'b_foot')).toMatchObject({ way: 'one' });
  });
  it('is no smaller than can be touched, and no larger than the sheet', () => {
    let page = musician;
    for (let n = 0; n < 30; n++)
      page = go(page, { do: 'place', on: 't_cut00000', where: 'smaller' }).page;
    expect(thing(page, 't_cut00000')?.at?.phone.w).toBeGreaterThan(23);
    for (let n = 0; n < 40; n++)
      page = go(page, { do: 'place', on: 't_cut00000', where: 'bigger' }).page;
    expect(refused(page, { do: 'place', on: 't_cut00000', where: 'bigger' }).says).toContain(
      'large',
    );
  });
  it('comes back when it is given a place', () => {
    const { page } = done(bakery, { do: 'away', on: 't_menu0000', keep: true });
    expect(
      thing(done(page, { do: 'place', on: 't_menu0000', where: 'first' }).page, 't_menu0000')
        ?.hidden,
    ).toBeUndefined();
  });
  it('goes where they said, and leads where they said', () => {
    expect(
      order(
        done(bakery, { do: 'place', on: 't_hours000', where: 'on the left of the photo' }).page,
      )[2],
    ).toEqual(['t_hours000', 't_photo000']);
    expect(
      done(bakery, { do: 'place', on: 'b_menu', where: 'at the top of our story' }).page.bands.find(
        (one) => one.id === 'b_menu',
      )?.room,
    ).toBe('r_story');
    expect(
      thing(done(bakery, { do: 'look', on: 't_photo000', opens: 'story.com' }).page, 't_photo000')
        ?.does?.open,
    ).toBe('https://story.com/');
    expect(
      done(bakery, { do: 'look', on: 't_menu0000', tie: 'pin', ground: 'linen' }).note,
    ).toContain('ground');
  });
});

describe('what is theirs', () => {
  it('and is asked about where an AI wrote it into words of its own', () => {
    const line = { do: 'own', what: 'words', text: 'Here since 1962, on Tuesdays too' };
    expect(done(bakery, line).note).toContain('“1962”, “Tuesdays”');
    expect(done(bakery, { ...line, said: 'since 62, tuesdays as well' }).note).toBeUndefined();
    expect(done(bakery, line, { by: 'hand' }).note).toBeUndefined();
  });
  it('and shown by a tap is the photo they tapped', () => {
    const files = ['f_first00000000000', 'f_second0000000000', 'f_third00000000000'];
    const pictures = files.map((picture, n) => ({ id: `p${n}`, picture, says: `Number ${n + 1}` }));
    const album = done(bakery, { do: 'own', what: 'pictures', fill: { pictures } }, { by: 'hand' });
    const out = done(album.page, { do: 'piece', on: album.made[0], take: files[2] });
    expect(thing(out.page, out.made[0] as string)?.fill).toEqual({
      picture: files[2],
      says: 'Number 3',
    });
    expect(
      refused(album.page, { do: 'piece', on: album.made[0], take: 'f_other00000000000' }).why,
    ).toBe('gone');
    const loaf = done(bakery, { do: 'piece', on: 'l_bread', take: 'f_whiteloaf1000000' });
    expect(thing(loaf.page, loaf.made[0] as string)?.fill).toMatchObject({
      picture: 'f_whiteloaf1000000',
    });
  });
  it('and strange answers are answered, never thrown', () => {
    const odd = { toString: 1, valueOf: 1 };
    for (const move of [
      { do: 'fact', fact: 'link', to: odd, said: 'my page' },
      { do: 'fact', fact: 'link', to: { to: odd }, said: 'my page' },
      { do: 'fact', fact: 'song', to: { link: odd }, said: 'my song' },
      { do: 'look', on: 't_title000', set: { size: odd } },
      { do: 'look', on: 't_photo000', opens: 'tel:+49301234567' },
      { do: 'look', on: 't_photo000', opens: 'mailto:a@example.com' },
    ])
      expect(refused(bakery, move).ok, JSON.stringify(move)).toBe(false);
    const cut = { id: 't_cut00001', band: 'b_top', is: 'own/cut', ver: 1, look: null, fill: {} };
    const bare = { ...bakery, things: [...bakery.things, cut] } as Page;
    expect(moves(bare, shelf, { do: 'place', on: 't_cut00001', where: 'turned a little' }).ok).toBe(
      true,
    );
    const pairs = { do: 'look', on: 't_title000', set: [{ field: 'size', value: 'small' }] };
    expect(done(bakery, pairs).ops.length).toBeGreaterThan(0);
  });

  it('is an entry they typed, too', () => {
    const fill = { items: [{ name: 'Tea', price: '40' }] };
    const typed = done(bakery, { do: 'own', what: 'list', fill }, { by: 'hand' });
    const on = typed.made[0] as string;
    const shown = thing(typed.page, on)?.fill as Record<string, unknown>;
    const entry = (shown.items as { id: string }[])[0]?.id;
    const price = { do: 'words', on, field: `items/${entry}/price`, to: '999' };
    expect(refused(typed.page, price).says).toContain('"said"');
    expect(refused(typed.page, { ...price, said: '..' }).ok).toBe(false);
    done(typed.page, { ...price, said: 'tea is 999 now' });
    for (const [field, to] of [
      [`items/${entry}`, { name: 'Invented', price: '1' }],
      ['items', []],
      ['items', [{ name: 'Invented' }]],
    ])
      expect(refused(typed.page, { do: 'words', on, field, to }).ok, String(field)).toBe(false);
  });
  it('is whatever only they can know, wherever it would stand', () => {
    const with_ = (fill: object, what = 'small/what-should-it-say') => ({ do: 'put', what, fill });
    for (const move of [
      with_({ sizes: [{ for: 'a family', price: 35 }] }),
      with_({ prices: [{ what: 'Frame', rate: 90 }] }, 'small/before-i-came'),
      with_({ birthdays: [{ name: 'Mia', born: '1990-04-02' }] }, 'small/page-301'),
      with_({ day: '2026-05-01', title: 'Lisbon' }, 'own/day'),
      with_({ title: 'The day we met', place: 'Lisbon' }, 'own/day'),
      { do: 'words', on: 'page', field: 'line', to: 'Baker of the year' },
      with_({ open: { mon: '9 to 5' } }, 'small/page-of-flat-52'),
      with_({ bookings: '+49 170 1234567' }, 'small/page-of-flat-52'),
      with_({ words: { place: 'Main Street 5' } }, 'small/page-of-flat-52'),
    ]) {
      const all = {
        ...shelf,
        get: (key: string, version?: number) => shelf.get(key) ?? elements.get(key, version),
      };
      const answer = (said?: string) =>
        moves(bakery, all, { ...move, ...(said ? { said } : {}) } as never, { by: 'ai' });
      expect(answer().says, JSON.stringify(move)).toContain('"said"');
      expect(answer('that is what I told you').ok, JSON.stringify(move)).toBe(true);
      expect(moves(bakery, all, move as never, { by: 'hand' }).ok).toBe(true);
    }
  });
  it('is never a name with nothing in it', () => {
    const said = 'as they told me';
    for (const move of [
      { do: 'room', name: ' ' },
      { do: 'room', on: 'r_story', name: ' ' },
      { do: 'list', on: 'l_bread', name: ' ', said },
      { do: 'fact', fact: 'place', to: { words: ' ' }, said },
      { do: 'fact', fact: 'song', to: { link: 'https://example.com/a', title: ' ' }, said },
      { do: 'fact', fact: 'line', to: 'Hello', said: '\u200b\u200b\u200b' },
      { do: 'fact', fact: 'line', to: 'Hello', said: '..' },
    ])
      expect(refused(bakery, move).ok, JSON.stringify(move)).toBe(false);
  });
  it('is told when other words take its place', () => {
    const fill = { text: 'Hello' };
    const { note } = done(bakery, { do: 'swap', on: 't_words000', what: 'own/title', fill });
    expect(note).toContain('We bake what we would eat');
  });
  it('needs their words', () => {
    expect(readMove({ do: 'fact', fact: 'phone', to: '+66 1' })).toHaveProperty('no');
    expect(refused(bakery, { do: 'list', on: 'l_bread', add: ['Buns'] }).says).toContain('said');
    expect(
      refused(bakery, { do: 'list', on: 'l_bread', change: [{ on: 'Rye', price: '95' }] }).says,
    ).toContain('said');
    // sold out is no invention
    expect(
      done(bakery, { do: 'list', on: 'l_bread', change: [{ on: 'Rye', off: true }] }).page.lists[0]
        ?.items[0]?.off,
    ).toBe(true);
  });
  it('is written down as they said it', () => {
    const hours = done(
      bakery,
      {
        do: 'fact',
        fact: 'hours',
        to: 'Mon-Fri 04:00-11:30, Sat 6 am to noon, Sun closed',
        said: 'we open at four',
      },
      { zone: 'Asia/Bangkok' },
    );
    expect(hours.page.facts.hours).toEqual({
      zone: 'Asia/Bangkok',
      week: [...Array(5).fill([['04:00', '11:30']]), [['06:00', '12:00']], []],
    });
    expect(
      refused(bakery, {
        do: 'fact',
        fact: 'hours',
        to: 'when I feel like it',
        said: 'when I feel like it',
      }).says,
    ).toContain('Mon-Fri');
    const link = done(empty, {
      do: 'fact',
      fact: 'link',
      to: { to: 'example.com/me', says: 'Me' },
      said: 'I am at example.com/me',
    }).page;
    expect(link.facts.links).toMatchObject([{ to: 'https://example.com/me', says: 'Me' }]);
    expect(
      refused(empty, { do: 'fact', fact: 'link', to: 'javascript:alert(1)', said: 'there' }).ok,
    ).toBe(false);
  });
  it('can’t be slipped in another way', () => {
    expect(
      refused(bakery, {
        do: 'own',
        what: 'list',
        fill: { items: [{ name: 'Invented', price: '99' }] },
      }).says,
    ).toContain('"do":"list"');
    expect(
      refused(bakery, { do: 'put', what: 'example/board', fill: { board: [{ name: 'Invented' }] } })
        .ok,
    ).toBe(false);
    expect(refused(bakery, { do: 'list', on: 'l_bread', add: ['Buns'], said: '    ' }).ok).toBe(
      false,
    );
    expect(refused(bakery, { do: 'words', on: 'page', to: 'Invented' }).says).toContain(
      '"fact":"name"',
    );
    expect(refused(bakery, { do: 'words', on: 't_title000', to: 'Invented' }).says).toContain(
      '"fact":"name"',
    );
    done(
      bakery,
      { do: 'own', what: 'list', fill: { items: [{ name: 'Typed', price: '99' }] } },
      { by: 'hand' },
    );
  });
  it('is a price only when it is one', () => {
    const made = done(empty, {
      do: 'list',
      name: 'All',
      add: [
        'Rye, 90 baht',
        'The small hall, 12 March',
        'Table for 2-4 people',
        'Tea – €3.50',
        'Rye - dark',
      ],
      said: 'all of it',
    });
    expect(made.page.lists[0]?.items.map(({ name, price }) => [name, price])).toEqual([
      ['Rye', '90 baht'],
      ['The small hall, 12 March', undefined],
      ['Table for 2-4 people', undefined],
      ['Tea', '€3.50'],
      ['Rye - dark', undefined],
    ]);
  });
  it('stays out of reach where a core element works', () => {
    expect(refused(bakery, { do: 'put', what: 'core/release', from: 'line' }).why).toBe('locked');
    expect(refused(bakery, { do: 'swap', on: 't_words000', what: 'core/release' }).why).toBe(
      'locked',
    );
    const own = done(musician, { do: 'band', with: ['t_core0000'], where: 'last' });
    expect(refused(own.page, { do: 'away', on: own.made[0], keep: true }).why).toBe('locked');
    expect(
      refused(musician, { do: 'words', on: 't_core0000', to: 'Other' }, { by: 'ai' }).why,
    ).toBe('locked');
    expect(
      refused(musician, { do: 'swap', on: 't_core0000', what: 'title' }, { by: 'ai' }).why,
    ).toBe('locked');
    expect(refused(musician, { do: 'away', on: 't_core0000' }).why).toBe('locked');
    done(musician, { do: 'look', on: 't_core0000', set: { sleeve: '#c8402a' } }, { by: 'ai' });
    done(musician, { do: 'words', on: 't_core0000', to: 'Other' }, { by: 'hand' });
  });
});

describe('lists', () => {
  it('change in one place', () => {
    const { page, says } = done(bakery, {
      do: 'list',
      on: 'the bread',
      add: ['Buns, 25 baht'],
      drop: ['Rye'],
      order: ['seeds', 'white'],
      said: 'buns are 25 now, no more rye',
    });
    expect(page.lists[0]?.items.map((one) => one.name)).toEqual([
      'Seven seeds',
      'White loaf',
      'Buns',
    ]);
    expect(page.lists[0]?.items[2]).toMatchObject({ price: '25 baht' });
    expect(says).toContain('more');
  });
  it('come with a place', () => {
    const { page, made } = done(empty, {
      do: 'list',
      name: 'Songs',
      add: [{ name: 'One' }, { name: 'Two', when: '1999' }],
      said: 'my songs are One and Two',
      where: 'first',
    });
    expect(made).toHaveLength(2);
    expect(thing(page, made[1] as string)?.is).toBe('own/list');
  });
  it('don’t go while something shows them', () => {
    expect(refused(bakery, { do: 'away', on: 'l_bread' }).says).toContain('t_menu0000');
  });
});

describe('bands and rooms', () => {
  it('are made, laid out and moved', () => {
    const { page, made } = done(bakery, {
      do: 'band',
      with: ['t_photo000', 't_words000'],
      way: 'side',
      where: 'first',
    });
    expect(order(page)[0]).toEqual(['t_photo000', 't_words000']);
    expect(made).toHaveLength(1);
    const grid = done(bakery, {
      do: 'band',
      on: 't_photo000',
      way: 'grid',
      wide: 4,
      air: 'close',
      ground: 'linen',
      title: 'The place',
    }).page;
    expect(grid.bands[2]).toMatchObject({
      way: 'grid',
      wide: 4,
      air: 'close',
      ground: { sort: 'cloth', is: 'linen' },
      title: 'The place',
    });
  });
  it('get loose and straight again without losing anything', () => {
    const loose = done(bakery, { do: 'band', on: 'b_foot', way: 'free' }).page;
    expect(thing(loose, 't_hours000')?.at).toBeDefined();
    const back = done(loose, { do: 'band', on: 'b_foot', way: 'side' }).page;
    expect(thing(back, 't_hours000')?.at).toBeUndefined();
  });
  it('make further pages, and nothing leads to one that went', () => {
    const { page, made } = done(bakery, { do: 'room', name: 'Our Story', with: ['t_hours000'] });
    expect(page.rooms[1]).toMatchObject({ word: 'our-story', name: 'Our Story' });
    expect(order(page, made[0])).toEqual([['t_hours000']]);
    const leads = done(page, { do: 'look', on: 't_photo000', opens: made[0] }).page;
    expect(thing(leads, 't_photo000')?.does?.open).toBe(made[0]);
    const gone = done(leads, { do: 'away', on: made[0] }).page;
    expect(thing(gone, 't_photo000')?.does).toBeUndefined();
  });
});

describe('looks, light, pieces and drawings', () => {
  it('stay readable whatever the colours', () => {
    done(bakery, { do: 'look', colours: ['#777777', '#7a7a7a', '#808080'] });
    done(bakery, {
      do: 'look',
      colours: ['#ff0', 'rgb(1,2,3)', 'red;}'],
      ground: 'brick',
      letters: 'bulbs',
      text: 'mono',
      hand: 'cedar',
      tie: 'pin',
    });
    expect(refused(bakery, { do: 'look', ground: 'marble' }).says).toContain('linen');
  });
  it('turn the dials, for the page or one thing', () => {
    const { page, says } = done(bakery, { do: 'light', night: 90, on: 'the menu' });
    expect(says).toBe('Made The board by the door darker');
    expect(thing(page, 't_menu0000')?.tone).toEqual({ night: 90 });
    // the time of day is seen on every ground, also on a page that was made dark
    for (const [name, one] of Object.entries(TEN)) {
      const [day, night] = (['day', 'night'] as const).map((to) => {
        const answer = moves(one, elements, { do: 'light', to });
        if (!answer.ok) throw new Error(answer.says);
        return lch(dress(applied(one, answer.ops).look).ground).l;
      }) as [number, number];
      expect(day - night, name).toBeGreaterThan(0.3);
    }
    expect(done(bakery, { do: 'light', to: 'night', night: 60 }).page.look.dials.night).toBe(60);
    expect(done(bakery, { do: 'light', to: 'night', worn: 80 }).page.look).toMatchObject({
      light: 'night',
      dials: { worn: 80 },
    });
    // where somebody turned it themselves, the light goes on from there, and back again
    const theirs = done(bakery, { do: 'light', to: 'day', night: 40 }).page;
    const dusk = done(theirs, { do: 'light', to: 'dusk' }).page;
    expect(dusk.look.dials.night).toBeGreaterThan(50);
    expect(done(dusk, { do: 'light', to: 'day' }).page.look.dials.night).toBe(40);
    expect(done(theirs, { do: 'light', to: 'hour' }).page.look.dials.night).toBe(40);
    // and said again beside something else it changes nothing
    expect(done(theirs, { do: 'light', to: 'day', worn: 70 }).page.look.dials).toMatchObject({
      night: 40,
      worn: 70,
    });
  });
  it('take one dish off the menu and give it its own place, still joined to the list', () => {
    const { page, made } = done(bakery, { do: 'piece', on: 'the menu', take: 'White loaf' });
    expect(thing(page, made[0] as string)).toMatchObject({
      is: 'own/picture',
      fill: { picture: 'f_whiteloaf1000000', says: { $from: 'lists/l_bread/items/i_white/name' } },
      from: { by: 'example' },
    });
    const seeds = done(bakery, { do: 'piece', on: 'l_bread', take: 'seeds' });
    expect(thing(seeds.page, seeds.made[0] as string)?.is).toBe('own/title');
  });
  it('draws', () => {
    const { page, made } = done(bakery, {
      do: 'draw',
      lines: [{ path: '10 10, 200 300 990 80' }],
      shows: 'a loaf',
      where: 'above the hours',
    });
    expect(thing(page, made[0] as string)?.fill).toMatchObject({
      tall: 320,
      lines: [{ pen: 'fine', colour: 2, path: '10 10 200 300 990 80' }],
    });
  });
  it('takes away what isn’t wanted, and the empty part with it', () => {
    const { page } = done(bakery, { do: 'away', on: 'the menu' });
    expect(page.bands.map((one) => one.id)).not.toContain('b_menu');
    expect(
      thing(done(bakery, { do: 'away', on: 'the menu', keep: true }).page, 't_menu0000')?.hidden,
    ).toBe(true);
  });
});

describe('several', () => {
  it('goes on with what was just made, and past what can’t be done', () => {
    const list = [
      { do: 'own', what: 'title', text: 'Bread is bread', says: 'Said it in three words' },
      { do: 'place', on: 'it', where: 'first' },
      { do: 'place', on: 'the piano', where: 'first' },
      { do: 'place', on: 'it', where: 'full width' },
    ].map((one) => (readMove(one) as { ok: SaidMove }).ok);
    const { page, done: all } = several(bakery, shelf, list, { seed: 's' });
    expect(all.map((one) => one.ok)).toEqual([true, true, false, true]);
    expect(all[0]?.says).toBe('Said it in three words');
    expect(page.things.find((one) => one.band === page.bands[0]?.id)?.fill).toEqual({
      text: 'Bread is bread',
    });
    expect(unsound(page, shelf)).toEqual([]);
  });
});

describe('reading what an AI sends', () => {
  it('rights the small things', () => {
    expect(tidy({ move: 'remove', id: 't_1' })).toEqual({ do: 'away', on: 't_1' });
    expect(tidy({ place: { thing: 't_1', position: 'first' } })).toEqual({
      do: 'place',
      on: 't_1',
      where: 'first',
    });
    expect(tidy({ do: 'put', element: 'own/title', text: 'Hi', at: 'first' })).toEqual({
      do: 'own',
      what: 'title',
      text: 'Hi',
      where: 'first',
    });
    expect(readMove({ do: 'text', id: 't_1', text: 'Hello' })).toMatchObject({
      ok: { do: 'words', on: 't_1', to: 'Hello' },
    });
    expect(readMove({ do: 'light', night: '80' })).toMatchObject({ ok: { night: 80 } });
  });
  it('says plainly what is wrong', () => {
    expect(readMove('make it nice')).toMatchObject({ no: expect.stringContaining('"do"') });
    expect(readMove({ do: 'dance' })).toMatchObject({
      no: expect.stringContaining('There is: put'),
    });
    expect(readMove({ do: 'place', on: 't_1' })).toMatchObject({
      no: '“place”, where: is missing. It needs: on, where.',
    });
  });
  it('gives both schemas, small enough to send', () => {
    expect(JSON.stringify(moveSchema()).length).toBeLessThan(18000);
    const flat = flatSchema();
    expect(flat.properties.do.enum).toEqual(WORDS);
    expect(JSON.stringify(flat).length).toBeLessThan(12000);
    expect(
      JSON.stringify(flatSchema(['own', 'words', 'place', 'look', 'away'])).length,
    ).toBeLessThan(5000);
  });
});

describe('hours', () => {
  const all = (...one: [string, string][]) => Array(7).fill(one);
  it('are read the way people write them', () => {
    expect(weekIn('daily 9-5')).toEqual(all(['09:00', '17:00']));
    expect(weekIn('10:00 - 22:00')).toEqual(all(['10:00', '22:00']));
    expect(weekIn('daily 8-8')).toEqual(all(['08:00', '20:00']));
    expect(weekIn('daily noon-5')).toEqual(all(['12:00', '17:00']));
    expect(weekIn('daily 4 pm to 11')).toEqual(all(['16:00', '23:00']));
    expect(weekIn('daily 5 to midnight')).toEqual(all(['17:00', '24:00']));
    expect(weekIn('daily 08:00-5:00')).toEqual(all(['08:00', '17:00']));
    expect(weekIn('daily 11:30-2 and 5-10')?.[0]).toEqual([
      ['11:30', '14:00'],
      ['17:00', '22:00'],
    ]);
    // one time by the clock of 24 hours, and the others are too
    expect(weekIn('Mon-Fri 7-16, Sat 6-10')?.[5]).toEqual([['06:00', '10:00']]);
    const each = ['Mon 9-17', 'Tue 9-17', 'Wed 9-17', 'Thu closed', 'Sat closed'];
    expect(weekIn(each)?.map((one) => one.length)).toEqual([1, 1, 1, 0, 0, 0, 0]);
    expect(weekIn(['9-17', '9-17', '9-17', '9-17', '9-17', 'closed', 'closed'])?.[4]).toEqual([
      ['09:00', '17:00'],
    ]);
    expect(weekIn('Open 9-17, Sunday closed')).toEqual([...all(['09:00', '17:00']).slice(1), []]);
    expect(weekIn('Tue to Sat 11:30-14:00 and 17-23')).toEqual([
      [],
      ...Array(5).fill([
        ['11:30', '14:00'],
        ['17:00', '23:00'],
      ]),
      [],
    ]);
    expect(weekIn('Mon-Fri 9-12 and 1-5')?.[0]).toEqual([
      ['09:00', '12:00'],
      ['13:00', '17:00'],
    ]);
    expect(weekIn({ mon: '7 am - 3 pm', sun: 'closed' })?.[0]).toEqual([['07:00', '15:00']]);
    expect(weekIn('Fri, Sat 20:00-02:00')?.[4]).toEqual([['20:00', '02:00']]);
    expect(weekIn('Mon-Fri 4 am - 11:30 am\nweekends 6 am to noon')?.[6]).toEqual([
      ['06:00', '12:00'],
    ]);
    expect(weekIn([[['07:00', '16:00']], [], [], [], [], [], []])?.[0]).toEqual([
      ['07:00', '16:00'],
    ]);
  });
  it('are not guessed', () => {
    for (const said of [
      'mostly',
      'Mon-Fri 9-17, closed on public holidays',
      'daily 9-17, kitchen closed from 15:00',
      'Mon-Fri 4-11:30',
      'Fri 8-2',
      'Fri 6-2',
      'daily 6-10',
      'daily 8-12',
      'daily 11am - 2',
      'daily 10 to 2 am',
      { mon: 'Mon 9-17', tue: 'Tue 9-17' },
      'Mon 9',
      'Mon 25-26',
      'Mon-Fri',
      '',
      ['a', 'b'],
      {},
    ]) {
      expect(weekIn(said), String(said)).toBeUndefined();
    }
  });
});

describe('a thousand people at once', () => {
  /** The elements as they are on the shelf, beside the few made up for the tests. */
  const real = elements.cards.filter((card) => !card.waits).map((card) => card.key);
  const both: Shelf = { get: (key, version) => shelf.get(key) ?? elements.get(key, version) };
  const places = [
    'first',
    'last',
    'full width',
    'half',
    'a third',
    'full screen',
    'bigger',
    'smaller',
    'turned a little',
    'straight',
    'above X',
    'below X',
    'beside X',
    'left of X',
    'on X',
    'in Y',
    'in X, bigger',
    'above Y',
  ];
  const random = (n: number, page: Page): unknown => {
    let i = 0;
    const next = () => chance(n, i++, 7);
    const one = <T>(all: readonly T[]): T => all[Math.floor(next() * all.length)] as T;
    const some = () => (page.things.length ? one(page.things).id : 'the title');
    const spot = () =>
      one(places)
        .replace('X', some())
        .replace('Y', page.bands.length ? one(page.bands).id : 'b_none');
    const keys = [
      ...real,
      'example/board',
      'example/frame',
      'example/dates',
      'own/title',
      'own/words',
      'own/picture',
      'own/pictures',
      'own/list',
      'own/link',
      'own/facts',
      'own/player',
      'own/day',
    ];
    const list = page.lists[0]?.id;
    return one<() => unknown>([
      () => ({
        do: 'put',
        what: one(keys),
        where: spot(),
        ...(next() < 0.5 && list ? { from: list } : {}),
      }),
      () => ({
        do: 'own',
        what: one(['title', 'words', 'picture', 'list', 'links', 'link', 'cut']),
        text: next() < 0.6 ? 'Some words' : undefined,
        where: spot(),
      }),
      () => ({ do: 'swap', on: some(), what: one(keys) }),
      () => ({
        do: 'pour',
        on: some(),
        from: one([
          list ?? 'name',
          'name',
          'line',
          'f_ovendoor22000000',
          'facts/phone',
          'facts/song',
        ]),
      }),
      () => ({ do: 'place', on: some(), where: spot() }),
      () => ({ do: 'place', on: some(), where: spot() }),
      () => ({
        do: 'place',
        on: page.bands.length ? one(page.bands).id : 'x',
        where: one(['first', 'last', `above ${some()}`, `below ${some()}`]),
      }),
      () => ({
        do: 'band',
        on: some(),
        way: one(['one', 'side', 'grid', 'strip', 'list', 'full', 'free']),
        ...(next() < 0.3 ? { wide: one([2, 3, 4]) } : {}),
      }),
      () => ({
        do: 'band',
        with: [some(), some()],
        way: one(['one', 'side', 'grid', 'free']),
        where: one(['first', 'last']),
      }),
      () => ({
        do: 'words',
        on: some(),
        to: one(['Hello', 'A longer line of words than most', '']),
      }),
      () => ({ do: 'piece', on: some(), where: spot() }),
      () => ({ do: 'away', on: some(), keep: next() < 0.3 }),
      () => ({ do: 'room', name: one(['Story', 'More', 'Übung & Spaß']), with: [some()] }),
      () => ({ do: 'away', on: page.rooms.length ? one(page.rooms).id : some() }),
      () => ({
        do: 'look',
        colours: [1, 2, 3, 4].map(
          () =>
            `#${Math.floor(next() * 0xffffff)
              .toString(16)
              .padStart(6, '0')}`,
        ),
        ground: one(['linen', 'plain', 'oak']),
      }),
      () => ({
        do: 'light',
        night: Math.round(next() * 100),
        messy: Math.round(next() * 100),
        ...(next() < 0.5 ? { on: some() } : {}),
      }),
      () => ({
        do: 'list',
        on: list ?? 'x',
        add: ['New one'],
        said: 'new one',
        order: ['New one'],
      }),
      () => ({ do: 'draw', lines: [{ path: '1 2 300 400' }], where: spot() }),
      () => ({ do: 'list', on: list ?? 'x', drop: [page.lists[0]?.items[0]?.id ?? 'x'] }),
      () => ({
        do: 'list',
        on: list ?? 'x',
        change: [{ on: page.lists[0]?.items.at(-1)?.id ?? 'x', note: '' }],
      }),
      () => ({ do: 'piece', on: some(), take: page.lists[0]?.items[0]?.id }),
      () => ({ do: 'look', ground: one(['linen', 'brick', 'paper', 'sky']) }),
      () => ({
        do: 'band',
        on: some(),
        ground: one(['linen', 'accent']),
        title: one(['Above', '']),
      }),
      () => ({
        do: 'pour',
        on: some(),
        from: 'name',
        as: one(['says', 'under', 'pictures/p1/says', 'board/i_rye/name', 'to']),
      }),
    ])();
  };

  // In ten groups, so that none of them nears the time a test may take on a busy machine.
  it.each(Array.from({ length: 10 }, (_, group) => group * 100))(
    'never leave a page that can’t be shown, from number %i on',
    (first) => {
      const pages = [bakery, musician, empty];
      let did = 0;
      for (let chain = first; chain < first + 100; chain++) {
        let page = pages[chain % 3] as Page;
        const lines: string[] = [];
        for (let n = 0; n < 10; n++) {
          const said = random(chain * 10 + n, page);
          const read = readMove(said);
          if ('no' in read) throw new Error(`${read.no} ${JSON.stringify(said)}`);
          const answer = moves(page, both, read.ok, {
            seed: `${chain}/${n}`,
            by: chain % 2 ? 'ai' : 'hand',
          });
          lines.push(`${JSON.stringify(said)} → ${answer.says}`);
          if (!answer.ok) continue;
          did++;
          const { facts, from } = {
            facts: page.facts,
            from: page.things.flatMap((t) => (t.from ? [t.id] : [])),
          };
          const was = page;
          const step = apply(page, answer.ops);
          page = step.page;
          const bad = [
            ...unsound(page, both),
            ...newStops(was, page, both, { by: { who: chain % 2 ? 'ai' : 'hand' } }).map(
              (one) => one.says,
            ),
            ...step.left.map((op) => `couldn’t: ${JSON.stringify(op)}`),
            ...(same(apply(page, step.back).page, was) ? [] : ['it doesn’t come back as it was']),
          ];
          if (bad.length) throw new Error(`${bad.join(' | ')}\n${lines.join('\n')}`);
          expect(page.facts).toEqual(facts);
          for (const id of from) if (thing(page, id)) expect(thing(page, id)?.from).toBeDefined();
        }
      }
      expect(did).toBeGreaterThan(600);
    },
  );
});
