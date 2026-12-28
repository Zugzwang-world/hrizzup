import type { BandLike, ItemLike, LookLike, PageLike, ThingLike } from '../page.ts';

/**
 * Invented people and places to try the brain on. None of them exists. They are as different from each
 * other as we could make them, because an idea that suits all of them is no idea.
 */

export const LOOK: LookLike = {
  ground: { sort: 'plain' },
  colours: ['#f4efe6', '#ffffff', '#1d1b18', '#b4472a', '#2f5d62'],
  light: 'day',
  letters: { way: 'plain', set: 'plain' },
  hand: 'plain',
  text: 'grotesk',
  tie: 'bare',
  dials: { night: 0, messy: 20, loud: 40, worn: 20 },
};

let count = 0;
function id(sort: string): string {
  count += 1;
  return `${sort}_${count.toString(36).padStart(8, '0')}`;
}

export function band(way: BandLike['way'], more: Partial<BandLike> = {}): BandLike {
  return { id: id('b'), room: '', way, ...more };
}

export function thing(
  is: string,
  on: BandLike,
  fill: ThingLike['fill'],
  more: Partial<ThingLike> = {},
): ThingLike {
  return { id: id('t'), band: on.id, is, ver: 1, fill, look: {}, ...more };
}

export function item(name: string, more: Partial<ItemLike> = {}): ItemLike {
  return { id: id('i'), name, ...more };
}

const PHOTO = (n: number) => `f_photo${String(n).padStart(11, '0')}`;

export function page(more: Partial<PageLike> & Pick<PageLike, 'name' | 'kind'>): PageLike {
  return { line: '', facts: {}, lists: [], look: LOOK, rooms: [], bands: [], things: [], ...more };
}

function bakery(): PageLike {
  const top = band('one');
  const shot = band('full');
  const words = band('one');
  return page({
    kind: 'business',
    name: 'Ofen 7',
    line: 'Bread from three in the morning',
    facts: {
      for: ['bread'],
      loves: ['sourdough'],
      hours: {
        zone: 'Europe/Vienna',
        week: [[['06:00', '12:00']], [['06:00', '12:00']], [], [], [], [], []],
      },
      place: { words: 'Hofgasse 7, by the water stairs', city: 'Graz' },
    },
    lists: [
      {
        id: 'l_breads001',
        name: 'Today’s bread',
        items: [
          item('Rye, two kilos', { price: '9' }),
          item('Walnut', { price: '6' }),
          item('Plait', { price: '4' }),
          item('Rolls', { price: '1' }),
        ],
      },
    ],
    bands: [top, shot, words],
    things: [
      thing('own/title', top, { text: 'Ofen 7' }),
      thing('own/picture', shot, { picture: PHOTO(1) }),
      thing('own/words', words, {
        text: 'We light the oven at one and sell from the window until the shelves are bare. Nothing is frozen, nothing waits for tomorrow. On Fridays there is plait, and on the last Saturday of the month we open the back door and anybody may push their own loaf in, as long as it fits the peel and they stay to see it come out again.',
      }),
    ],
  });
}

function dj(): PageLike {
  const top = band('full', { edge: 'window' });
  const more = band('one');
  const last = band('strip');
  return page({
    kind: 'person',
    name: 'Nur Halim',
    line: 'Slow records, loud rooms',
    facts: {
      loves: ['vinyl', 'night trains'],
      song: { link: 'https://soundcloud.com/x/y', title: 'Platform 9, 04:10' },
      links: [
        { id: 'k1', to: 'https://soundcloud.com/x', says: 'SoundCloud' },
        { id: 'k2', to: 'https://instagram.com/x', says: 'Instagram' },
      ],
    },
    lists: [
      {
        id: 'l_nights001',
        name: 'Next nights',
        items: [
          item('Cellar at Rosa’s', { when: '2027-01-15' }),
          item('Boat, lower deck', { when: '2027-01-23' }),
          item('Halle 4', { when: '2027-02-06' }),
        ],
      },
    ],
    look: {
      ...LOOK,
      light: 'night',
      colours: ['#0d0d10', '#1a1a20', '#f2f2f2', '#ff4d2e', '#3b5bff'],
    },
    bands: [top, more, last],
    things: [
      thing('own/title', top, { text: 'Nur Halim' }),
      thing('own/picture', more, { picture: PHOTO(2) }),
      thing('own/pictures', last, {
        pictures: [
          { id: 'i_pic00003', picture: PHOTO(3) },
          { id: 'i_pic00004', picture: PHOTO(4) },
          { id: 'i_pic00005', picture: PHOTO(5) },
        ],
      }),
    ],
  });
}

function widower(): PageLike {
  const top = band('one');
  const next = band('side', { wide: 2 });
  return page({
    kind: 'person',
    name: 'Albrecht M.',
    line: 'I repair radios nobody sells parts for',
    facts: { loves: ['radios', 'chess'] },
    lists: [
      {
        id: 'l_radios001',
        name: 'On the bench',
        items: [
          item('Portable, 1962', { note: 'hums', picture: PHOTO(6) }),
          item('Kitchen set', { note: 'no sound at all', picture: PHOTO(7) }),
          item('Car radio', { note: 'waits for a knob', picture: PHOTO(8) }),
          item('Night-table set', { note: 'done, call Irma', picture: PHOTO(9), off: true }),
        ],
      },
    ],
    bands: [top, next],
    things: [
      thing('own/title', top, { text: 'Albrecht repairs' }),
      thing('own/words', next, { text: 'Bring it even if somebody told you it is dead.' }),
      thing('own/picture', next, { picture: PHOTO(6) }),
    ],
  });
}

function poet(): PageLike {
  const top = band('one', { air: 'far' });
  return page({
    kind: 'person',
    name: 'Ines',
    line: '',
    facts: { loves: ['poems'] },
    bands: [top],
    things: [thing('own/words', top, { text: 'the stairs know which of us is late' })],
  });
}

function choir(): PageLike {
  const top = band('one');
  const dates = band('list');
  const faces = band('grid', { wide: 3 });
  const lines = band('one');
  return page({
    kind: 'organisation',
    name: 'The Tuesday Choir',
    line: 'Forty voices and one good pianist',
    facts: { for: ['singing together'], place: { words: 'The old fire station', city: 'Tartu' } },
    lists: [
      {
        id: 'l_dates0001',
        name: 'Concerts',
        items: [
          item('Harbour church', { when: '2027-01-30', note: 'bring a coat' }),
          item('School hall', { when: '2027-03-06' }),
          item('Under the bridge', { when: '2027-05-01' }),
        ],
      },
    ],
    bands: [top, dates, faces, lines],
    things: [
      thing('own/title', top, { text: 'The Tuesday Choir' }),
      thing('own/list', dates, {
        title: 'Evenings',
        items: { $from: 'lists/l_dates0001', as: 'own' },
      }),
      thing('own/pictures', faces, {
        pictures: [
          { id: 'i_pic00010', picture: PHOTO(10) },
          { id: 'i_pic00011', picture: PHOTO(11) },
          { id: 'i_pic00012', picture: PHOTO(12) },
        ],
      }),
      thing('own/words', lines, { text: 'Nobody has to read music. Everybody has to come back.' }),
      thing('own/facts', lines, {}),
    ],
  });
}

function empty(): PageLike {
  return page({ kind: 'person', name: 'Sam' });
}

export const PAGES = { bakery, dj, widower, poet, choir, empty } as const;
