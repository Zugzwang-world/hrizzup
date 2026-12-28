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
      { id: 'i_link0001', to: 'https://example.com/before', says: 'Before and after' },
      { id: 'i_link0002', to: 'https://example.com/valves', says: 'Which valve is it?' },
      { id: 'i_link0003', to: 'https://example.com/post', says: 'Sending one by post' },
    ],
  },
  lists: [
    {
      id: 'l_forsale0',
      name: 'Playing again',
      items: [
        {
          id: 'i_radio001',
          name: 'The red one from the harbour café',
          note: 'New cloth, all its own knobs',
          price: '£140',
          picture: 'f_trybench00000000',
        },
        {
          id: 'i_radio002',
          name: 'Green kitchen set',
          price: '£95',
          picture: 'f_trygreen00000000',
        },
        {
          id: 'i_radio003',
          name: 'Cream, 1957',
          note: 'A little hum, which we like',
          price: '£120',
          picture: 'f_trycream00000000',
        },
        {
          id: 'i_radio004',
          name: 'Bedside, dark red',
          price: '£80',
          picture: 'f_trynight00000000',
          off: true,
        },
      ],
    },
    {
      id: 'l_evenings',
      name: 'Evenings',
      items: [
        {
          id: 'i_night001',
          name: 'Bring your own, we open it together',
          when: 'Thu 19:30',
          price: '£8',
        },
        { id: 'i_night002', name: 'Soldering for the frightened', when: 'Sat 10:00' },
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
    { id: 'r_mending0', word: 'help', name: 'What we can mend' },
    { id: 'r_bypost00', word: 'post', name: 'By post' },
  ],
  bands: [
    band('b_radio001', 'side'),
    band('b_radio002', 'grid', { title: 'On the shelf now', wide: 3 }),
    band('b_radio003', 'full'),
    band('b_radio004', 'side', { ground: { sort: 'plain', is: 'second' } }),
    band('b_radio005', 'strip', { title: 'Through the winter' }),
    band('b_radio006', 'free', { tall: 560, ground: { sort: 'wood', is: 'boards' } }),
    band('b_radio007', 'one'),
    band('b_radio008', 'list', { title: 'Elsewhere' }),
    band('b_radio009', 'one', { ground: { sort: 'plain', is: 'accent' }, air: 'far' }),
  ],
  things: [
    thing(
      't_radio001',
      'b_radio001',
      'title',
      { text: 'Old radios, playing again' },
      { size: 'big' },
    ),
    thing(
      't_radio002',
      'b_radio001',
      'words',
      {
        text: 'Bring the one from the attic. Nine times out of ten it is one tired part and forty years of dust.',
      },
      { as: 'lead' },
    ),
    thing('t_radio003', 'b_radio001', 'link', {
      to: 'mailto:bench@example.com',
      says: 'Tell us what it does',
    }),
    thing('t_radio004', 'b_radio001', 'picture', {
      picture: 'f_trybench00000000',
      says: 'The harbour café’s, on a Tuesday',
      alt: 'A red radio beside a lamp',
    }),
    thing('t_radio005', 'b_radio002', 'picture', {
      picture: 'f_trygreen00000000',
      says: 'Kitchen, about 1961',
    }),
    thing('t_radio006', 'b_radio002', 'picture', {
      picture: 'f_trycream00000000',
      says: 'Somebody’s first wage',
    }),
    thing('t_radio007', 'b_radio002', 'picture', {
      picture: 'f_tryvalve00000000',
      says: 'What usually goes',
    }),
    thing('t_radio008', 'b_radio003', 'picture', {
      picture: 'f_trynight00000000',
      alt: 'A radio under a lamp at night',
    }),
    thing('t_radio009', 'b_radio003', 'title', {
      text: 'After six it is quiet enough to hear what is wrong',
      under: 'So that is when we work.',
    }),
    thing('t_radio010', 'b_radio004', 'title', { text: 'How it goes' }),
    thing('t_radio011', 'b_radio004', 'words', {
      text: 'We open it while you are there, and you see what we see. If it can’t be mended we say so, and you owe us nothing.\n\nMost take a week. Some wait for a part from Poland and take until spring.\n\nThere is more at https://example.com/how.',
    }),
    thing(
      't_radio012',
      'b_radio004',
      'words',
      { text: 'My grandmother’s voice was on the dial, in pencil.' },
      { as: 'quote' },
    ),
    thing('t_radio013', 'b_radio004', 'facts', {}, {}),
    thing('t_radio014', 'b_radio005', 'picture', { picture: 'f_trycream00000000' }),
    thing('t_radio015', 'b_radio005', 'picture', {
      picture: 'f_trybench00000000',
      says: 'New cloth',
    }),
    thing('t_radio016', 'b_radio005', 'picture', { picture: 'f_tryvalve00000000' }),
    thing('t_radio017', 'b_radio005', 'picture', { picture: 'f_trynight00000000' }),
    thing('t_radio018', 'b_radio005', 'picture', { picture: 'f_trygreen00000000' }),
    thing(
      't_radio019',
      'b_radio006',
      'cut',
      { picture: 'f_trycut0000000000', alt: 'A yellow radio' },
      { size: 100 },
      { at: { phone: { x: 20, y: 24, w: 250, h: 214, r: -4 } } },
    ),
    thing(
      't_radio020',
      'b_radio006',
      'words',
      { text: 'Not for sale. It was the first one, and it still only gets one station.' },
      { as: 'hand' },
      { at: { phone: { x: 130, y: 262, w: 236, h: 130, r: 2 } } },
    ),
    thing(
      't_radio021',
      'b_radio006',
      'ink',
      {
        tall: 320,
        lines: [
          {
            id: 'i_line0001',
            path: '60 160 140 60 230 250 320 70 410 240 500 80 590 230 680 110 770 200 900 150',
            pen: 'brush',
          },
        ],
        alt: 'A wave, drawn by hand',
      },
      {},
      { at: { phone: { x: 24, y: 470, w: 200, h: 64, r: 0 } } },
    ),
    thing('t_radio022', 'b_radio007', 'list', {
      title: 'Playing again',
      items: { $from: 'lists/l_forsale0', as: 'own' },
    }),
    thing(
      't_radio023',
      'b_radio007',
      'list',
      { title: 'Evenings', items: { $from: 'lists/l_evenings', as: 'own' } },
      { as: 'days' },
    ),
    thing('t_radio024', 'b_radio007', 'day', {
      day: '2026-12-19',
      title: 'Fourteen radios on one station',
      place: 'The bench',
      people: 'everybody who came',
      text: 'For a minute the whole yard had the same song in it.',
      pictures: [
        { id: 'i_day00001', picture: 'f_trygreen00000000' },
        { id: 'i_day00002', picture: 'f_trycream00000000' },
      ],
    }),
    thing('t_radio025', 'b_radio007', 'pictures', {
      pictures: [
        { id: 'i_photo001', picture: 'f_trybench00000000' },
        { id: 'i_photo002', picture: 'f_trygreen00000000', says: 'Before' },
        { id: 'i_photo003', picture: 'f_trycream00000000', says: 'After' },
        { id: 'i_photo004', picture: 'f_trynight00000000' },
      ],
    }),
    thing('t_radio026', 'b_radio007', 'met', {}),
    thing(
      't_radio027',
      'b_radio008',
      'link',
      { to: 'https://example.com/book', says: 'A small book of faults' },
      { as: 'line' },
    ),
    thing(
      't_radio028',
      'b_radio008',
      'player',
      {
        link: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
        title: 'Finding the hum',
        by: 'Four minutes, no talking',
      },
      { as: 'line' },
    ),
    thing('t_radio031', 'b_radio008', 'sound', {
      sound: 'f_tryhum0000000000',
      says: 'The hum of the green one, at night',
    }),
    thing('t_radio029', 'b_radio009', 'title', { text: 'Tune in' }, { size: 'huge' }),
    thing(
      't_radio030',
      'b_radio009',
      'links',
      { links: { $from: 'facts/links' } },
      { as: 'words' },
    ),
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
  bands: [band('b_letter01', 'one', { air: 'far' }), band('b_letter02', 'one')],
  things: [
    thing(
      't_letter01',
      'b_letter01',
      'title',
      { text: 'Send me a letter and I will answer it' },
      { size: 'big' },
    ),
    thing('t_letter02', 'b_letter02', 'words', {
      text: 'By post, on paper, about anything. I have done this since 2009 and the oldest answer took eleven months, because the question was good.',
    }),
    thing('t_letter03', 'b_letter02', 'picture', {
      picture: 'f_trybench00000000',
      says: 'Where I sit',
    }),
  ],
};

/** A page with three of our own elements on it: what they say is written in their drawer, and they can be tried where they stand. */
export const threeElements: Page = {
  v: 2,
  kind: 'business',
  name: 'Quarry Lane Oven',
  line: 'Bread from Thursday to Sunday, until it is gone',
  open: true,
  facts: { place: { words: '9 Quarry Lane', city: 'Matlock' }, mail: 'oven@example.com' },
  lists: [],
  look: { ...oneLetter.look },
  rooms: [],
  bands: [
    band('b_oven0001', 'one'),
    band('b_oven0002', 'one'),
    band('b_oven0003', 'side'),
    band('b_oven0004', 'one'),
  ],
  things: [
    thing('t_oven0001', 'b_oven0001', 'title', { text: 'What is left today' }),
    {
      id: 't_oven0002',
      band: 'b_oven0002',
      is: 'small/eleven-left',
      ver: 1,
      fill: {
        words: { slate: 'More at half past two' },
        board: [
          { id: 'i_oven0001', name: 'Quarry loaf', left: 4, price: '£3.80', line: 'the dark one' },
          { id: 'i_oven0002', name: 'Seeded round', left: 2, price: '£4.20' },
          { id: 'i_oven0003', name: 'Cheese twist', left: 5, price: '£1.90', line: 'still warm' },
        ],
      },
      look: {},
    },
    {
      id: 't_oven0003',
      band: 'b_oven0003',
      is: 'small/bell-plate',
      ver: 1,
      fill: {
        words: { name: 'Quarry Lane Oven' },
        ways: [
          { id: 'i_oven0011', name: 'A cake for a day', line: 'Tell us three days before' },
          { id: 'i_oven0012', name: 'Bread for a café', line: 'We deliver before seven' },
          { id: 'i_oven0013', name: 'Learn to bake', line: 'Four people, one Sunday a month' },
        ],
      },
      look: {},
    },
    thing('t_oven0004', 'b_oven0003', 'words', {
      text: 'Ring for a cake, for a standing order, or to spend a Sunday at the table with flour up to your elbows.',
    }),
    thing('t_oven0005', 'b_oven0004', 'facts', {}),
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
