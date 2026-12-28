import { clean, type FileFacts, type Page } from '@hrizzup/page';
import { bakery, musician } from './pages.ts';

/** Ten pages as unlike each other as their owners, all invented, to try an idea on before anybody sees it. */

export const photo = (name: string) => `f_${name.padEnd(16, '0')}`;
type Bandy = Partial<Page['bands'][number]>;
type Thingy = [is: string, fill: object, more?: object];

function page(
  name: string,
  parts: readonly (readonly [Bandy, ...Thingy[]])[],
  more: Omit<Partial<Page>, 'look'> & { look?: Partial<Page['look']> } = {},
): Page {
  const word = (n: number, m = 0) =>
    `${name.toLowerCase().replace(/[^a-z]/g, '')}xxxx`.slice(0, 4) + `${n}${m}`.padStart(4, '0');
  return clean({
    ...bakery,
    kind: 'person',
    line: '',
    facts: {},
    lists: [],
    rooms: [],
    name,
    ...more,
    look: { ...bakery.look, ...more.look },
    bands: parts.map(([band], n) => ({
      ...{ id: `b_${word(n)}`, room: '', way: 'one' as const },
      ...band,
    })),
    things: parts.flatMap(([, ...things], n) =>
      things.map(([is, fill, extra], m) => ({
        ...{ id: `t_${word(n, m + 1)}`, band: `b_${word(n)}`, is, ver: 1, look: {}, fill },
        ...extra,
      })),
    ),
  } as Page);
}
const list = (id: string, name: string, ...items: object[]) => ({
  ...{ id, name },
  items: items.map((one, n) => ({ id: `i_${n}`, ...one })) as Page['lists'][number]['items'],
});
const shows = (id: string) => ({ items: { $from: `lists/${id}`, as: 'own' } });
const own = { text: { $from: 'name' }, under: { $from: 'line' } };
const at = (x: number, y: number, w: number, h: number, r = 0) => ({
  at: { phone: { x, y, w, h, r } },
});

export const TEN: Readonly<Record<string, Page>> = {
  'a bakery': {
    ...bakery,
    things: bakery.things.map((one) =>
      one.id === 't_menu0000' ? { ...one, is: 'own/list', fill: shows('l_bread') } : one,
    ) as Page['things'],
  },
  'a band': {
    ...musician,
    things: musician.things.filter((one) => /^own\//.test(one.is)),
    bands: musician.bands.filter((band) =>
      musician.things.some((one) => one.band === band.id && /^own\//.test(one.is)),
    ),
  },
  'a photographer, no words': page(
    'Ines Example',
    [
      [{ way: 'full', edge: 'window' }, ['own/picture', { picture: photo('harbour') }]],
      [
        { way: 'grid', wide: 3, air: 'close' },
        ...['roof', 'ferry', 'dog', 'stairs'].map(
          (one): Thingy => ['own/picture', { picture: photo(one) }],
        ),
      ],
      [{}, ['own/title', own]],
    ],
    {
      look: { light: 'night', ground: { sort: 'plain' }, letters: { way: 'plain', set: 'grand' } },
    },
  ),
  'a poet, no pictures': page('Tarmo Example', [
    [{ air: 'far' }, ['own/title', own]],
    [{ air: 'far' }, ['own/words', { text: 'The bus was late.\nSo was I.\nWe left together.' }]],
    [
      {},
      ['own/words', { text: 'I write on the way home and cross out at breakfast.' }],
      ['own/words', { text: 'Nobody has asked me to stop yet.' }],
    ],
  ]),
  'a law office': page(
    'Example and Daughters',
    [
      [
        { way: 'side', wide: 2 },
        ['own/title', own],
        ['own/picture', { picture: photo('office'), says: 'The door, second floor' }],
      ],
      [{ title: 'What we do' }, ['own/list', shows('l_work')]],
      [
        { way: 'side', wide: 2 },
        ['own/facts', {}],
        ['own/words', { text: 'Write what happened, in your own words. We answer by Friday.' }],
      ],
    ],
    {
      kind: 'business',
      line: 'Rent, work, neighbours',
      facts: { phone: '+66 00 000 0000', place: { words: 'Example Street 3' } },
      lists: [
        list(
          'l_work',
          'What we do',
          { name: 'Rent', note: 'The deposit that never came back' },
          { name: 'Work', note: 'Let go by message' },
          { name: 'Neighbours', note: 'The hedge, mostly' },
        ),
      ],
      look: { ground: { sort: 'plain' }, text: 'serif', letters: { way: 'plain', set: 'grand' } },
    },
  ),
  'a choir': page(
    'The Altos Example',
    [
      [{}, ['own/title', own], ['own/words', { text: 'Thirty of us. Two can read music.' }]],
      [{}, ['own/list', shows('l_dates')]],
      [
        { way: 'strip' },
        ...['hall', 'bus', 'cake'].map((one): Thingy => ['own/picture', { picture: photo(one) }]),
      ],
      [
        {},
        [
          'own/links',
          {
            links: [
              { id: 'k_1', to: 'https://example.com/a', says: 'Hear us' },
              { id: 'k_2', to: 'https://example.com/b', says: 'Write to Ann' },
            ],
          },
        ],
      ],
    ],
    {
      kind: 'organisation',
      line: 'Thursdays, side door',
      lists: [
        list(
          'l_dates',
          'When we sing',
          { name: 'Rehearsal', when: 'Thursday, 19:30' },
          { name: 'Summer concert', when: '12 June, 18:00', note: 'in the yard' },
          { name: 'Rehearsal, after the holidays', when: '3 September, 19:30' },
        ),
      ],
      look: { ground: { sort: 'cloth', is: 'gingham' }, letters: { way: 'cut', set: 'toy' } },
    },
  ),
  'a table full of things': page(
    'Bo Example',
    [
      [
        { way: 'free', ground: { sort: 'wood', is: 'oak' } },
        ['own/title', own, at(24, 30, 330, 120)],
        ['own/picture', { picture: photo('key') }, at(20, 190, 200, 150, -4)],
        ['own/picture', { picture: photo('coin') }, at(180, 380, 180, 140, 5)],
        ['own/words', { text: 'All of this was in one jacket.' }, at(30, 560, 300, 60)],
      ],
    ],
    { look: { tie: 'tape', dials: { night: 50, messy: 80, loud: 40, worn: 70 } } },
  ),
  'one line and a name': page('Kim Example', [
    [{}, ['own/title', own], ['own/words', { text: 'I would rather not be known.' }]],
  ]),
  'a page of links': page(
    'Radio Example',
    [
      [{}, ['own/title', own]],
      [
        { way: 'list' },
        ...['Listen', 'Yesterday’s hour', 'Send us a song', 'Who we are'].map(
          (says, n): Thingy => ['own/link', { to: `https://example.com/${n}`, says }],
        ),
      ],
      [{}, ['own/player', { link: 'https://example.com/song', title: 'Night bus', by: 'Nobody' }]],
    ],
    { kind: 'organisation', line: 'On from ten until the last bus', look: { text: 'mono' } },
  ),
  'things from the shelf': page(
    'Studio Example',
    [
      [{ ground: { sort: 'photo', file: photo('desk') } }, ['own/title', own]],
      [
        { way: 'side', wide: 2 },
        ['small/eleven-left', {}],
        [
          'own/pictures',
          {
            pictures: ['one', 'two', 'three'].map((one, n) => ({
              id: `i_${n}`,
              picture: photo(one),
            })),
          },
        ],
      ],
      [
        {},
        [
          'own/day',
          { title: 'The day the kiln broke', text: 'We ate outside.', place: 'Behind the shop' },
        ],
      ],
    ],
    { kind: 'business', line: 'Cups, mostly' },
  ),
};

const COLOURS = ['#e6ded0', '#3b4a4f', '#a34a2c', '#8f9d8b', '#1f2526'];
/** The files of those pages, as they come from the store. */
export const FILES: Readonly<Record<string, FileFacts>> = Object.fromEntries(
  [...JSON.stringify(TEN).matchAll(/f_[A-Za-z0-9]{16}/g)].map(([id]) => [
    id,
    {
      ...{ id, bytes: 1, url: '', wide: 1200, tall: 900 },
      sort: 'picture' as const,
      colours: COLOURS,
    },
  ]),
);
