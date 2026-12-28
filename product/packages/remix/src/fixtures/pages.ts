import { clean, type ElementRecord, ownRecords } from '@hrizzup/page';
import type { Band, Look, Page, Thing } from '../page.ts';
import type { Shelf } from '../record.ts';

/** A few records in the shape `@hrizzup/shelf` gives, made up for the tests. */
const made: readonly ElementRecord[] = [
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
        map: { name: 'name', left: 'count' },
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
    recipes: [
      {
        ...{ as: 'tickets', to: 'tickets', takes: 'list', least: 2, most: 12, needs: ['when'] },
        map: { who: 'name', day: 'when' },
      },
    ],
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

const all = new Map<string, ElementRecord>([
  ...Object.entries(ownRecords),
  ...made.map((one) => [one.key, one] as const),
]);
export const shelf: Shelf & { all(): ElementRecord[] } = {
  get: (key) => made.find((one) => one.key === key),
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
export const bakery: Page = clean({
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
        {
          id: 'i_white',
          name: 'White loaf',
          price: '70',
          count: 11,
          picture: 'f_whiteloaf1000000',
        },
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
    thing('t_title000', 'b_top', 'own/title', {
      text: { $from: 'name' },
      under: { $from: 'line' },
    }),
    thing('t_words000', 'b_top', 'own/words', {
      text: 'We bake what we would eat ourselves, and we stop when it is gone.',
    }),
    thing(
      't_menu0000',
      'b_menu',
      'example/board',
      {
        words: { slate: 'Today' },
        board: { $from: 'lists/l_bread', as: 'board' },
      },
      { from: { by: 'example' } },
    ),
    thing('t_photo000', 'b_foot', 'own/picture', {
      picture: 'f_ovendoor22000000',
      says: 'The oven door',
    }),
    thing('t_hours000', 'b_foot', 'own/facts', {}),
    thing('t_story000', 'b_story', 'own/words', { text: 'It began with one oven.' }),
  ],
  open: true,
});

/** An example musician: things lie loose, dates, a song, a drawing. */
export const musician: Page = clean({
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
      cover: 'f_coverone10000000',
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
      't_name0000',
      'b_wall',
      'own/title',
      { text: { $from: 'name' } },
      { at: { phone: { x: 24, y: 20, w: 330, h: 97, r: -2 } } },
    ),
    thing(
      't_cut00000',
      'b_wall',
      'own/cut',
      { picture: 'f_guitarcut0000000' },
      {
        at: {
          phone: { x: 60, y: 140, w: 270, h: 270, r: 4 },
          wide: { x: 300, y: 80, w: 500, h: 500, r: 4 },
        },
      },
    ),
    thing(
      't_song0000',
      'b_wall',
      'own/player',
      { $from: 'facts/song' },
      { at: { phone: { x: 30, y: 430, w: 300, h: 430, r: 0 } } },
    ),
    thing('t_dates000', 'b_dates', 'example/dates', {
      tickets: { $from: 'lists/l_dates', as: 'tickets' },
    }),
    thing('t_links000', 'b_more', 'own/links', { links: { $from: 'facts/links' } }),
    thing('t_pics0000', 'b_more', 'own/pictures', {
      pictures: [
        { id: 'p1', picture: 'f_stageone10000000', says: 'Loud' },
        { id: 'p2', picture: 'f_stagetwo20000000' },
      ],
    }),
    thing('t_core0000', 'b_more', 'core/release', { title: 'Example Song' }),
  ],
  open: true,
});

/** A page that has only just begun. */
export const empty: Page = clean({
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
});
