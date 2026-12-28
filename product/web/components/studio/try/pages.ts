import type { Band, Json, Page, Thing } from '@hrizzup/page';

/** Invented pages to try the studio with, and for the checks: nobody's, and never shown to visitors. */

const band = (id: string, way: Band['way'], more: Partial<Band> = {}): Band => ({
  id,
  room: '',
  way,
  ...more,
});
const thing = (
  id: string,
  at: string,
  is: string,
  fill: Json,
  look: Json = {},
  more: Partial<Thing> = {},
): Thing => ({ id, band: at, is: `own/${is}`, ver: 1, fill, look, ...more });

/** Every one of the page's own things, and every way a band can lie. */
export const radioBench: Page = {
  v: 2,
  kind: 'business',
  name: 'The Radio Bench',
  line: 'Old radios, playing again',
  open: true,
  facts: {
    hours: {
      zone: 'Europe/London',
      week: [
        [],
        [['10:00', '17:30']],
        [['10:00', '17:30']],
        [],
        [
          ['10:00', '13:00'],
          ['14:00', '19:00'],
        ],
        [['09:00', '14:00']],
        [],
      ],
      note: 'Ring twice. The first ring is for the dog.',
    },
    place: { words: '4 Tanner’s Yard, behind the bakery', city: 'Lewes' },
    phone: '+44 20 7946 0123',
    mail: 'bench@example.com',
    links: [
      { id: 'fl1', to: 'https://example.com/before', says: 'Before and after' },
      { id: 'fl2', to: 'https://example.com/valves', says: 'Which valve is it?' },
      { id: 'fl3', to: 'https://example.com/post', says: 'Sending one by post' },
    ],
  },
  lists: [
    {
      id: 'l_sale',
      name: 'Playing again',
      items: [
        {
          id: 'i1',
          name: 'The red one from the harbour café',
          note: 'New cloth, all its own knobs',
          price: '£140',
          picture: 'try_bench',
        },
        { id: 'i2', name: 'Green kitchen set', price: '£95', picture: 'try_green' },
        {
          id: 'i3',
          name: 'Cream, 1957',
          note: 'A little hum, which we like',
          price: '£120',
          picture: 'try_cream',
        },
        { id: 'i4', name: 'Bedside, dark red', price: '£80', picture: 'try_night', off: true },
      ],
    },
    {
      id: 'l_days',
      name: 'Evenings',
      items: [
        { id: 'd1', name: 'Bring your own, we open it together', when: 'Thu 19:30', price: '£8' },
        { id: 'd2', name: 'Soldering for the frightened', when: 'Sat 10:00' },
      ],
    },
  ],
  look: {
    ground: { sort: 'paper', is: 'laid' },
    colours: ['#efe6d2', '#fbf6ea', '#241d18', '#b23a22', '#2f5a4b'],
    light: 'day',
    letters: { way: 'print', set: 'grand' },
    hand: 'nextdoor',
    text: 'slab',
    tie: 'bare',
    dials: { night: 50, messy: 50, loud: 50, worn: 50 },
  },
  rooms: [
    { id: 'r_help', word: 'help', name: 'What we can mend' },
    { id: 'r_post', word: 'post', name: 'By post' },
  ],
  bands: [
    band('b1', 'side'),
    band('b2', 'grid', { title: 'On the shelf now', wide: 3 }),
    band('b3', 'full'),
    band('b4', 'side', { ground: { sort: 'plain', is: 'second' } }),
    band('b5', 'strip', { title: 'Through the winter' }),
    band('b6', 'free', { tall: 560, ground: { sort: 'wood', is: 'boards' } }),
    band('b7', 'one'),
    band('b8', 'list', { title: 'Elsewhere' }),
    band('b9', 'one', { ground: { sort: 'plain', is: 'accent' }, air: 'far' }),
  ],
  things: [
    thing('t1', 'b1', 'title', { text: 'Old radios, playing again' }, { size: 'big' }),
    thing(
      't2',
      'b1',
      'words',
      {
        text: 'Bring the one from the attic. Nine times out of ten it is one tired part and forty years of dust.',
      },
      { as: 'lead' },
    ),
    thing('t3', 'b1', 'link', { to: 'mailto:bench@example.com', says: 'Tell us what it does' }),
    thing('t4', 'b1', 'picture', {
      picture: 'try_bench',
      says: 'The harbour café’s, on a Tuesday',
      alt: 'A red radio beside a lamp',
    }),
    thing('t5', 'b2', 'picture', { picture: 'try_green', says: 'Kitchen, about 1961' }),
    thing('t6', 'b2', 'picture', { picture: 'try_cream', says: 'Somebody’s first wage' }),
    thing('t7', 'b2', 'picture', { picture: 'try_valve', says: 'What usually goes' }),
    thing('t8', 'b3', 'picture', { picture: 'try_night', alt: 'A radio under a lamp at night' }),
    thing('t9', 'b3', 'title', {
      text: 'After six it is quiet enough to hear what is wrong',
      under: 'So that is when we work.',
    }),
    thing('t10', 'b4', 'title', { text: 'How it goes' }),
    thing('t11', 'b4', 'words', {
      text: 'We open it while you are there, and you see what we see. If it can’t be mended we say so, and you owe us nothing.\n\nMost take a week. Some wait for a part from Poland and take until spring.\n\nThere is more at https://example.com/how.',
    }),
    thing(
      't12',
      'b4',
      'words',
      { text: 'My grandmother’s voice was on the dial, in pencil.' },
      { as: 'quote' },
    ),
    thing('t13', 'b4', 'facts', {}, {}),
    thing('t14', 'b5', 'picture', { picture: 'try_cream' }),
    thing('t15', 'b5', 'picture', { picture: 'try_bench', says: 'New cloth' }),
    thing('t16', 'b5', 'picture', { picture: 'try_valve' }),
    thing('t17', 'b5', 'picture', { picture: 'try_night' }),
    thing('t18', 'b5', 'picture', { picture: 'try_green' }),
    thing(
      't19',
      'b6',
      'cut',
      { picture: 'try_cut', alt: 'A yellow radio' },
      { size: 100 },
      { at: { phone: { x: 20, y: 24, w: 250, h: 214, r: -4 } } },
    ),
    thing(
      't20',
      'b6',
      'words',
      { text: 'Not for sale. It was the first one, and it still only gets one station.' },
      { as: 'hand' },
      { at: { phone: { x: 130, y: 262, w: 236, h: 130, r: 2 } } },
    ),
    thing(
      't21',
      'b6',
      'ink',
      {
        tall: 320,
        lines: [
          {
            id: 'k1',
            path: '60 160 140 60 230 250 320 70 410 240 500 80 590 230 680 110 770 200 900 150',
            pen: 'brush',
          },
        ],
        alt: 'A wave, drawn by hand',
      },
      {},
      { at: { phone: { x: 24, y: 470, w: 200, h: 64, r: 0 } } },
    ),
    thing('t22', 'b7', 'list', {
      title: 'Playing again',
      items: { $from: 'lists/l_sale', as: 'own' },
    }),
    thing(
      't23',
      'b7',
      'list',
      { title: 'Evenings', items: { $from: 'lists/l_days', as: 'own' } },
      { as: 'days' },
    ),
    thing('t24', 'b7', 'day', {
      day: '2026-12-19',
      title: 'Fourteen radios on one station',
      place: 'The bench',
      people: 'everybody who came',
      text: 'For a minute the whole yard had the same song in it.',
      pictures: [
        { id: 'p1', picture: 'try_green' },
        { id: 'p2', picture: 'try_cream' },
      ],
    }),
    thing('t25', 'b7', 'pictures', {
      pictures: [
        { id: 'q1', picture: 'try_bench' },
        { id: 'q2', picture: 'try_green', says: 'Before' },
        { id: 'q3', picture: 'try_cream', says: 'After' },
        { id: 'q4', picture: 'try_night' },
      ],
    }),
    thing('t26', 'b7', 'met', {}),
    thing(
      't27',
      'b8',
      'link',
      { to: 'https://example.com/book', says: 'A small book of faults' },
      { as: 'line' },
    ),
    thing(
      't28',
      'b8',
      'player',
      {
        link: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
        title: 'Finding the hum',
        by: 'Four minutes, no talking',
      },
      { as: 'line' },
    ),
    thing('t31', 'b8', 'sound', { sound: 'try_hum', says: 'The hum of the green one, at night' }),
    thing('t29', 'b9', 'title', { text: 'Tune in' }, { size: 'huge' }),
    thing('t30', 'b9', 'links', { links: { $from: 'facts/links' } }, { as: 'words' }),
  ],
};

/** Somebody's own page: a letter, plain type, three things. */
export const oneLetter: Page = {
  v: 2,
  kind: 'person',
  name: 'Imogen Achterberg',
  line: 'Writes back',
  open: true,
  facts: { mail: 'imogen@example.com' },
  lists: [],
  look: {
    ground: { sort: 'plain' },
    colours: ['#f6f3ec', '#ffffff', '#1f2326', '#2747c7', '#d9a441'],
    light: 'day',
    letters: { way: 'plain', set: 'street' },
    hand: 'cedar',
    text: 'serif',
    tie: 'bare',
    dials: { night: 50, messy: 50, loud: 50, worn: 50 },
  },
  rooms: [],
  bands: [band('c1', 'one', { air: 'far' }), band('c2', 'one')],
  things: [
    thing('s1', 'c1', 'title', { text: 'Send me a letter and I will answer it' }, { size: 'big' }),
    thing('s2', 'c2', 'words', {
      text: 'By post, on paper, about anything. I have done this since 2009 and the oldest answer took eleven months, because the question was good.',
    }),
    thing('s3', 'c2', 'picture', { picture: 'try_bench', says: 'Where I sit' }),
  ],
};

export const tryPages = { bench: radioBench, letter: oneLetter } as const;

/** People that the invented page's owner met. */
export const tryMet = [
  {
    id: 'm1',
    name: 'Noor',
    line: 'We talked about lamps for an hour.',
    day: '2026-12-12',
    place: 'Lewes',
  },
  { id: 'm2', name: 'Ama', line: 'You gave me a radio. It hums.', day: '2026-11-02' },
];
