import type { Band, Look, Page, Thing } from '../page.ts';
import type { Made, Shelf } from '../shelf.ts';
import { ownRecords } from './own.ts';

/** A few records in the shape `@hrizzup/shelf` gives, made up for the tests. */
const made: readonly Made[] = [
  {
    key: 'example/board',
    version: 3,
    name: 'The board by the door',
    says: 'A slate that is written on every morning.',
    fill: {
      words: {
        kind: 'group',
        fields: {
          slate: { kind: 'text', ask: 'What is written at the top?', max: 34, need: true },
          foot: { kind: 'text', ask: 'And at the bottom?', max: 60 },
        },
      },
      board: {
        kind: 'list',
        max: 8,
        of: {
          kind: 'group',
          fields: {
            name: { kind: 'text', ask: 'What is it?', max: 40, need: true },
            left: { kind: 'number', min: 0, max: 99 },
          },
        },
      },
    },
    look: {
      chalk: { kind: 'colour', label: 'Chalk', default: '#f3efe2' },
      frame: {
        kind: 'choice',
        label: 'Frame',
        options: [
          { name: 'wood', label: 'Wood' },
          { name: 'none', label: 'None' },
        ],
        default: 'wood',
      },
    },
    starts: ['words/slate', 'board'],
    about: ['fill.words.slate', 'fill.board.*.name', 'fill.words.foot'],
    recipes: [
      {
        as: 'board',
        to: 'board',
        takes: 'list',
        least: 2,
        most: 8,
      },
    ],
    remix: 'all',
    kind: 'list or menu',
    size: { half: true, narrow: 0.8 },
  },
  {
    key: 'example/frame',
    version: 1,
    name: 'A photo on a nail',
    says: 'One photo that hangs a little crooked.',
    fill: {
      photo: { kind: 'file', of: 'picture', ask: 'Which photo?', need: true },
      under: { kind: 'text', ask: 'What is written under it?', max: 40 },
    },
    look: {},
    starts: ['photo'],
    about: ['fill.under'],
    remix: 'all',
    kind: 'picture',
    tone: ['messy', 'night'],
    size: { half: true, narrow: 1.1 },
  },
  {
    key: 'example/dates',
    version: 2,
    name: 'Tickets in a drawer',
    says: 'One ticket for each date.',
    fill: {
      tickets: {
        kind: 'list',
        max: 12,
        of: {
          kind: 'group',
          fields: { who: { kind: 'text', max: 40 }, day: { kind: 'text', max: 30 } },
        },
      },
    },
    look: {},
    starts: ['tickets'],
    about: ['fill.tickets.*.who'],
    recipes: [{ as: 'tickets', to: 'tickets', takes: 'list', least: 2, most: 12, needs: ['when'] }],
    remix: 'all',
    size: { page: true, narrow: 0.6 },
  },
  {
    key: 'core/release',
    version: 1,
    name: 'A record, taken apart',
    says: 'One song in its layers.',
    fill: { title: { kind: 'text', ask: 'What is it called?', max: 80, need: true } },
    look: { sleeve: { kind: 'colour', label: 'Sleeve', default: '#222222' } },
    starts: ['title'],
    about: ['fill.title'],
    remix: 'look',
    size: { page: true },
  },
  {
    key: 'example/guestbook',
    version: 1,
    name: 'Guest book',
    says: 'Visitors write in it.',
    fill: {},
    look: {},
    starts: [],
    about: [],
    waits: true,
  },
];

const all = new Map<string, Made>([
  ...Object.entries(ownRecords as unknown as Record<string, Made>),
  ...made.map((one) => [one.key, one] as const),
]);
export const shelf: Shelf & { all(): Made[] } = {
  get: (key) => all.get(key),
  all: () => made.slice(),
};

const look: Look = {
  ground: { sort: 'paper', is: 'laid' },
  colours: ['#efe6d2', '#fbf6ea', '#2a211b', '#b8451f', '#2f6b62'],
  light: 'day',
  letters: { way: 'paint', set: 'poster' },
  hand: 'annie',
  text: 'serif',
  tie: 'bare',
  dials: { night: 50, messy: 50, loud: 50, worn: 50 },
};

const band = (id: string, more: Partial<Band> = {}): Band => ({
  id,
  room: '',
  way: 'one',
  ...more,
});
const thing = (
  id: string,
  of: string,
  is: string,
  fill: Thing['fill'],
  more: Partial<Thing> = {},
): Thing => ({
  id,
  band: of,
  is,
  ver: all.get(is)?.version ?? 1,
  fill,
  look: {},
  ...more,
});

/** An example bakery: a title, some words, the menu on a slate, a photo, hours. */
export const bakery: Page = {
  v: 2,
  kind: 'business',
  name: 'Example Bakery',
  line: 'Bread from four in the morning',
  facts: {
    for: ['sourdough'],
    place: { words: 'Example Street 12', city: 'Exampletown' },
    phone: '+66 00 000 0000',
  },
  lists: [
    {
      id: 'l_bread',
      name: 'Bread',
      items: [
        { id: 'i_rye', name: 'Rye', price: '90', count: 6 },
        { id: 'i_white', name: 'White loaf', price: '70', count: 11, picture: 'f_whiteloaf1' },
        { id: 'i_seeds', name: 'Seven seeds', price: '110', note: 'Saturdays only' },
      ],
    },
  ],
  look,
  rooms: [{ id: 'r_story', word: 'story', name: 'Our story' }],
  bands: [
    band('b_top'),
    band('b_menu'),
    band('b_foot', { way: 'side', wide: 2 }),
    band('b_story', { room: 'r_story' }),
  ],
  things: [
    thing('t_title', 'b_top', 'own/title', { text: { $from: 'name' }, under: { $from: 'line' } }),
    thing('t_words', 'b_top', 'own/words', {
      text: 'We bake what we would eat ourselves, and we stop when it is gone.',
    }),
    thing(
      't_menu',
      'b_menu',
      'example/board',
      {
        words: { slate: 'Today' },
        board: { $from: 'lists/l_bread', as: 'board' },
      },
      { from: { by: 'example' } },
    ),
    thing('t_photo', 'b_foot', 'own/picture', { picture: 'f_ovendoor22', says: 'The oven door' }),
    thing('t_hours', 'b_foot', 'own/facts', {}),
    thing('t_story', 'b_story', 'own/words', { text: 'It began with one oven.' }),
  ],
  open: true,
};

/** An example musician: things lie loose, dates, a song, a drawing. */
export const musician: Page = {
  v: 2,
  kind: 'person',
  name: 'Example Player',
  line: '',
  facts: {
    loves: ['chess'],
    links: [{ id: 'k_1', to: 'https://example.com/me', says: 'Everywhere' }],
    song: {
      link: 'https://example.com/song',
      title: 'Example Song',
      by: 'Example Player',
      cover: 'f_coverone1',
    },
  },
  lists: [
    {
      id: 'l_dates',
      name: 'Dates',
      items: [
        { id: 'i_a', name: 'The small hall', when: '3 January' },
        { id: 'i_b', name: 'A cellar', when: '9 January' },
        { id: 'i_c', name: 'Outside', when: '1 May' },
      ],
    },
  ],
  look: {
    ...look,
    ground: { sort: 'plain' },
    colours: ['#17181c', '#22242b', '#f1ece0', '#e8c14b', '#7aa7c7'],
    text: 'grotesk',
  },
  rooms: [],
  bands: [
    band('b_wall', { way: 'free', tall: 620 }),
    band('b_dates', { way: 'full', edge: 'window', title: 'Soon' }),
    band('b_more', { way: 'grid', wide: 3 }),
  ],
  things: [
    thing(
      't_name',
      'b_wall',
      'own/title',
      { text: { $from: 'name' } },
      { at: { phone: { x: 24, y: 20, w: 330, h: 97, r: -2 } } },
    ),
    thing(
      't_cut',
      'b_wall',
      'own/cut',
      { picture: 'f_guitarcut' },
      {
        at: {
          phone: { x: 60, y: 140, w: 270, h: 270, r: 4 },
          wide: { x: 300, y: 80, w: 500, h: 500, r: 4 },
        },
      },
    ),
    thing(
      't_song',
      'b_wall',
      'own/player',
      { $from: 'facts/song' },
      { at: { phone: { x: 30, y: 430, w: 300, h: 150, r: 0 } } },
    ),
    thing('t_dates', 'b_dates', 'example/dates', {
      tickets: { $from: 'lists/l_dates', as: 'tickets' },
    }),
    thing('t_links', 'b_more', 'own/links', { links: { $from: 'facts/links' } }),
    thing('t_pics', 'b_more', 'own/pictures', {
      pictures: [
        { id: 'p1', picture: 'f_stageone1', says: 'Loud' },
        { id: 'p2', picture: 'f_stagetwo2' },
      ],
    }),
    thing('t_core', 'b_more', 'core/release', { title: 'Example Song' }),
  ],
  open: true,
};

/** A page that has only just begun. */
export const empty: Page = {
  v: 2,
  kind: 'person',
  name: 'Example',
  line: '',
  facts: {},
  lists: [],
  look: { ...look, ground: { sort: 'plain' }, letters: { way: 'plain', set: 'poster' } },
  rooms: [],
  bands: [],
  things: [],
  open: false,
};
