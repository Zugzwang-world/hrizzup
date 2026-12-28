import type { BandLike, FactsLike, ItemLike, Json, ListLike, LookLike, PageLike } from '../page.ts';

/**
 * Twenty-four invented pages: eight people and places from eight parts of life, each at three sizes, as
 * a page looks on its first evening, after a week and after a season. None of them exists. The exam, the
 * brake against sameness and the examples in the console all use these and nothing else (CHARTER.md,
 * 3.5, 5.4 and 6.2), so what they contain is as unlike as we could make it.
 */
export type PanelPage = {
  id: string;
  size: 1 | 2 | 3;
  page: PageLike;
  today: string;
  /** What a visitor would miss on it: at least one of the first eight ideas must see to each. */
  needs: readonly string[];
};

type Rows = readonly (string | readonly [string, Omit<ItemLike, 'id' | 'name'>])[];

/** Lays a page out in one go. Ids only count up, so the same page has the same ids every time. */
export class Maker {
  private n = 0;
  private readonly name: string;
  readonly page: PageLike;

  constructor(name: string, page: Partial<PageLike> & Pick<PageLike, 'name' | 'kind'>) {
    this.name = name;
    this.page = {
      line: '',
      facts: {},
      lists: [],
      look: LOOK,
      rooms: [],
      bands: [],
      things: [],
      ...page,
    };
  }

  private id(sort: string): string {
    this.n += 1;
    return `${sort}_${`${this.name}${String(this.n).padStart(8, '0')}`.slice(-8)}`;
  }

  photo(): string {
    this.n += 1;
    return `f_${`${this.name}${String(this.n).padStart(16, '0')}`.slice(-16)}`;
  }

  list(name: string, rows: Rows): Json {
    const items = rows.map((row): ItemLike => {
      const [of, more] = typeof row === 'string' ? [row, {}] : row;
      const picture = more.picture ? { picture: this.photo() } : {};
      return { id: this.id('i'), name: of, ...more, ...picture };
    });
    const list: ListLike = { id: this.id('l'), name, items };
    this.page.lists.push(list);
    return { title: name, items: { $from: `lists/${list.id}`, as: 'own' } };
  }

  band(look: Partial<BandLike>, ...things: [is: string, fill: Json, more?: object][]): this {
    const band: BandLike = { id: this.id('b'), room: '', way: 'one', ...look };
    this.page.bands.push(band);
    for (const [is, fill, more] of things) {
      const id = this.id('t');
      this.page.things.push({ id, band: band.id, is, ver: 1, fill, look: {}, ...more });
    }
    return this;
  }

  pictures(n: number): Json {
    const pictures = Array.from({ length: n }, () => ({
      id: this.id('i'),
      picture: this.photo(),
    }));
    return { pictures };
  }
}

export const LOOK: LookLike = {
  ground: { sort: 'plain' },
  colours: ['#f4efe6', '#ffffff', '#1d1b18', '#b4472a', '#2f5d62'],
  light: 'day',
  letters: { way: 'plain', set: 'poster' },
  hand: 'annie',
  text: 'grotesk',
  tie: 'bare',
  dials: { night: 0, messy: 20, loud: 40, worn: 20 },
};
const NIGHT: LookLike = {
  ...LOOK,
  light: 'night',
  colours: ['#0d0d10', '#1a1a20', '#f2f2f2', '#ff4d2e', '#3b5bff'],
};

type Day = [string, string] | null;

/** A week has seven days, Monday first, and the page package refuses a page with fewer. */
export const DAYS = (
  ...open: [Day, Day, Day, Day, Day, Day, Day]
): NonNullable<FactsLike['hours']> => ({
  zone: 'Europe/Vienna',
  week: open.map((day) => (day ? [day] : [])),
});

type Size = 1 | 2 | 3;

/** A bakery that sells from its window until the shelves are bare. */
function bakery(size: Size): PageLike {
  const make = new Maker('bak', {
    kind: 'business',
    name: 'Ofen 7',
    line: 'Bread from three in the morning',
    facts: {
      for: ['bread'],
      loves: ['sourdough'],
      place: { words: 'Hofgasse 7, by the water stairs', city: 'Graz' },
      hours: DAYS(
        ['06:00', '12:00'],
        ['06:00', '12:00'],
        null,
        ['06:00', '12:00'],
        null,
        null,
        null,
      ),
    },
  });
  const breads = make.list('Today’s bread', [
    ['Rye, two kilos', { price: '9' }],
    ['Walnut', { price: '6', note: 'nuts from the yard behind the church' }],
    ['Plait', { price: '4' }],
    ['Rolls', { price: '1' }],
  ]);
  make.band({}, ['own/title', { text: 'Ofen 7' }]);
  make.band({ way: 'full' }, ['own/picture', { picture: make.photo() }]);
  if (size > 1) {
    make.band({}, [
      'own/words',
      {
        text: 'We light the oven at one and sell from the window until the shelves are bare. Nothing is frozen, nothing waits for tomorrow. On Fridays there is plait, and on the last Saturday of the month we open the back door and anybody may push their own loaf in, as long as it fits the peel and they stay to see it come out again.',
      },
    ]);
    make.band({ way: 'list' }, ['own/list', breads], ['own/facts', {}]);
  }
  if (size > 2) {
    make.band({ way: 'side', wide: 2 }, ['own/picture', { picture: make.photo() }]);
    make.band({}, [
      'own/list',
      make.list('Who we buy from', [
        'The mill at the weir',
        'Two sisters with bees',
        'Salt, by post',
      ]),
    ]);
    make.band({ way: 'grid', wide: 3 }, ['own/pictures', make.pictures(5)]);
    make.band({}, ['own/words', { text: 'What is left at noon goes to the ferry crew.' }]);
  }
  return make.page;
}

/** Somebody who plays records at night, and whose links say more than the page does. */
function nights(size: Size): PageLike {
  const make = new Maker('dj', {
    kind: 'person',
    name: 'Nur Halim',
    line: 'Slow records, loud rooms',
    look: NIGHT,
    facts: {
      loves: ['vinyl', 'night trains'],
      song: { link: 'https://soundcloud.com/x/y', title: 'Platform 9, 04:10' },
      links: [
        { id: 'k_dj000001', to: 'https://soundcloud.com/x', says: 'SoundCloud' },
        { id: 'k_dj000002', to: 'https://instagram.com/x', says: 'Instagram' },
      ],
    },
  });
  const next = make.list('Next nights', [
    ['Cellar at Rosa’s', { when: '2027-01-15' }],
    ['Boat, lower deck', { when: '2027-01-23' }],
    ['Halle 4', { when: '2027-02-06' }],
  ]);
  make.band({ way: 'full', edge: 'window' }, ['own/title', { text: 'Nur Halim' }]);
  make.band({}, ['own/picture', { picture: make.photo() }]);
  if (size > 1) {
    make.band({ way: 'list' }, ['own/list', next]);
    make.band({ way: 'strip' }, ['own/pictures', make.pictures(4)]);
  }
  if (size > 2) {
    make.band({}, [
      'own/player',
      { link: 'https://soundcloud.com/x/y', title: 'Platform 9, 04:10' },
    ]);
    make.band({}, [
      'own/words',
      { text: 'I play the second hour, when nobody looks at the door any more.' },
    ]);
    make.band({}, [
      'own/list',
      make.list('Records I never lend', [
        ['The one with the scratch', { note: 'third track, you know it when you hear it' }],
        ['White label, no name', { note: 'bought from a man on a ferry' }],
        ['My aunt’s wedding single', {}],
      ]),
    ]);
    make.band({}, ['own/links', { links: { $from: 'facts/links' } }]);
  }
  return make.page;
}

/** A man who repairs radios nobody sells parts for, and collects the ones he can't save. */
function radios(size: Size): PageLike {
  const make = new Maker('rad', {
    kind: 'person',
    name: 'Albrecht M.',
    line: 'I repair radios nobody sells parts for',
    facts: { loves: ['radios', 'chess'], phone: '+43 660 000' },
  });
  const bench = make.list('On the bench', [
    ['Portable, 1962', { note: 'hums', picture: 'x' }],
    ['Kitchen set', { note: 'no sound at all', picture: 'x' }],
    ['Car radio', { note: 'waits for a knob', picture: 'x' }],
    ['Night-table set', { note: 'done, call Irma', picture: 'x', off: true }],
    ['Travel set in a case', { note: 'smells of cellar' }],
  ]);
  make.band({}, ['own/title', { text: 'Albrecht repairs' }]);
  make.band(
    { way: 'side', wide: 2 },
    ['own/words', { text: 'Bring it even if somebody told you it is dead.' }],
    ['own/picture', { picture: make.photo() }],
  );
  if (size > 1) {
    make.band({ way: 'list' }, ['own/list', bench]);
    make.band({}, ['own/facts', {}]);
  }
  if (size > 2) {
    make.band({}, ['small/apply-here', {}]);
    make.band({}, [
      'own/list',
      make.list('In the cupboard, never for sale', [
        ['Bakelite, brown', { picture: 'x' }],
        ['Bakelite, black', { picture: 'x' }],
        ['The one from the lighthouse', { picture: 'x' }],
        ['Shortwave, ex-navy', { picture: 'x' }],
        ['Toy radio', { picture: 'x' }],
        ['Red portable', { picture: 'x' }],
        ['Hotel set, room 12', { picture: 'x' }],
        ['No name, no back', { picture: 'x' }],
        ['Prayer radio', { picture: 'x' }],
      ]),
    ]);
    make.band({}, [
      'own/words',
      {
        text: 'I learned it from a neighbour who never explained anything. He let me hold the lamp. After two years he handed me the iron without looking up, and that was the exam. When he died I got his drawers, forty of them, all labelled in a hand I still copy when nobody is watching. Some of the labels I have never understood.',
      },
    ]);
    make.band({}, [
      'own/player',
      { link: 'https://example.com/hum', title: 'Fifty hertz', why: 'The hum itself' },
    ]);
  }
  return make.page;
}

/** A choir that needs a tenor and doesn't say so. */
function choir(size: Size): PageLike {
  const make = new Maker('cho', {
    kind: 'organisation',
    name: 'The Tuesday Choir',
    line: 'Forty voices and one good pianist',
    facts: { for: ['singing together'], place: { words: 'The old fire station', city: 'Tartu' } },
  });
  const dates = make.list('Concerts', [
    ['Harbour church', { when: '2026-12-20', note: 'bring a coat' }],
    ['School hall', { when: '2027-03-06' }],
    ['Under the bridge', { when: '2027-05-01' }],
  ]);
  make.band({}, ['own/title', { text: 'The Tuesday Choir', under: 'Tuesdays, seven sharp' }]);
  make.band({ way: 'list' }, ['own/list', dates]);
  if (size > 1) {
    make.band({ way: 'grid', wide: 3 }, ['own/pictures', make.pictures(3)]);
    make.band(
      {},
      ['own/words', { text: 'Nobody has to read music. All of us have to come back.' }],
      ['own/facts', {}],
    );
  }
  if (size > 2) {
    make.band({}, ['small/the-altos-again', {}]);
    make.band({}, [
      'own/day',
      { title: 'First evening', day: '2009-01-02', text: 'Nine of us, and the heating was off.' },
    ]);
    make.band({}, [
      'own/list',
      make.list('Songs we know by heart', [
        'The ferry song',
        'Two in Latin',
        'The one for weddings',
        'Goodnight, harbour',
      ]),
    ]);
    make.band({}, ['own/link', { to: 'https://example.com/join', says: 'Come and sing' }]);
  }
  return make.page;
}

/** A plant nursery on a hill, loud with colour and short of words. */
function nursery(size: Size): PageLike {
  const make = new Maker('nur', {
    kind: 'business',
    name: 'Hillside Nursery',
    line: 'Plants that survive you',
    look: { ...LOOK, letters: { way: 'paint', set: 'brush' }, dials: { ...LOOK.dials, loud: 70 } },
    facts: {
      for: ['plants', 'advice'],
      loves: ['mushrooms'],
      hours: DAYS(
        ['09:00', '18:00'],
        ['09:00', '18:00'],
        ['09:00', '18:00'],
        ['09:00', '18:00'],
        ['09:00', '18:00'],
        ['09:00', '16:00'],
        null,
      ),
      links: [{ id: 'k_nu000001', to: 'https://hillside.etsy.com', says: 'Etsy' }],
    },
  });
  const now = make.list('Ready to plant', [
    ['Broad beans', { count: 40 }],
    ['Rhubarb crowns', { count: 6 }],
    ['Sweet peas', { count: 24 }],
    ['Quince, two years old', { count: 3 }],
  ]);
  make.band(
    {},
    ['own/title', { text: 'Hillside Nursery' }],
    ['own/words', { text: 'Ask us what died. We won’t laugh.' }],
  );
  if (size > 1) {
    make.band({ way: 'grid', wide: 2 }, ['own/pictures', make.pictures(4)]);
    make.band({ way: 'list' }, ['own/list', now], ['own/facts', {}]);
  }
  if (size > 2) {
    make.band({}, ['small/what-to-sow-now', {}]);
    make.band({ way: 'full', edge: 'window' }, [
      'own/picture',
      { picture: make.photo(), says: 'The slope in March' },
    ]);
    make.band({}, ['own/links', { links: { $from: 'facts/links' } }]);
    make.band({}, ['own/words', { text: 'How much sun does it get, really?' }]);
  }
  return make.page;
}

/** Somebody riding a bicycle very far, who writes a line a day. */
function rider(size: Size): PageLike {
  const make = new Maker('rid', {
    kind: 'person',
    name: 'Teo',
    line: 'Lisbon to Tbilisi, slowly',
    facts: {
      loves: ['bicycles', 'soup'],
      place: { words: 'somewhere after Skopje' },
      links: [{ id: 'k_ri000001', to: 'https://youtube.com/@x', says: 'YouTube' }],
    },
  });
  const stops = make.list('Where I slept', [
    ['Barn, two dogs', { when: '2026-11-02', note: 'they snored' }],
    ['Under a bridge', { when: '2026-11-05', note: 'dry' }],
    ['A dentist’s sofa', { when: '2026-11-09', note: 'he looked at my teeth' }],
    ['Bus stop with a door', { when: '2026-11-14', note: 'real door' }],
  ]);
  make.band({ way: 'full', edge: 'window' }, ['own/picture', { picture: make.photo() }]);
  make.band({}, ['own/title', { text: 'Teo' }]);
  if (size > 1) {
    make.band({ way: 'list' }, ['own/list', stops]);
    make.band({}, [
      'own/day',
      { title: 'The wheel', day: '2026-11-10', text: 'Bent it on a goat path. The goat was fine.' },
    ]);
  }
  if (size > 2) {
    make.band({}, ['own/day', { title: 'Rain, four days', day: '2026-11-20' }]);
    make.band({}, [
      'own/day',
      { title: 'A wedding', day: '2026-12-05', text: 'I was the only one in cycling shoes.' },
    ]);
    make.band({}, ['own/picture', { picture: make.photo(), says: 'Breakfast' }]);
    make.band({}, [
      'own/list',
      make.list('In the bags', [
        'Two shirts',
        'A pot',
        'Spokes, taped to the frame',
        'A letter I don’t open',
      ]),
    ]);
    make.band({}, ['own/met', {}]);
  }
  return make.page;
}

/** A translator with almost nothing on the page, all of it words. */
function translator(size: Size): PageLike {
  const make = new Maker('tra', {
    kind: 'person',
    name: 'Ines Oduya',
    line: '',
    look: { ...LOOK, text: 'serif', dials: { ...LOOK.dials, loud: 10 } },
    facts: { loves: ['poems', 'dictionaries'], mail: 'x' },
  });
  make.band({ air: 'far' }, ['own/words', { text: 'the stairs know which of us is late' }]);
  if (size > 1) {
    make.band({}, [
      'own/words',
      {
        text: 'I translate from three languages into a fourth, which is not my first. That is the point. In a language one has had to learn, every word was once a decision, and one never quite forgets it. I work slowly, mostly in the mornings, and I send back what I cannot do. What I like most are letters: nobody wrote them to be read by me.',
      },
    ]);
    make.band({}, [
      'own/list',
      make.list('Lately', [
        ['A cookbook without quantities', {}],
        ['Forty letters from a lighthouse', {}],
        ['Instructions for a stove, 1911', {}],
      ]),
    ]);
  }
  if (size > 2) {
    make.band({}, ['small/words-only-we-use', {}]);
    make.band({}, [
      'own/words',
      { text: '“You have made him sound kinder than he was,” she said, and paid.' },
      { look: { as: 'quote' } },
    ]);
    make.band({}, ['own/ink', { lines: [], alt: 'A fern' }]);
    make.band({}, ['own/words', { text: 'Write if it isn’t urgent.' }]);
  }
  return make.page;
}

/** A page somebody makes for their grandmother's eightieth birthday. */
function present(size: Size): PageLike {
  const make = new Maker('gif', {
    kind: 'person',
    name: 'Marta',
    line: 'Eighty, and still not wearing the glasses',
    gift: { to: 'Marta', from: 'all of us', day: '2027-01-09' },
    facts: { loves: ['card games', 'dogs'] },
  });
  make.band({}, ['own/title', { text: 'Marta' }]);
  if (size > 1) {
    make.band({}, ['own/picture', { picture: make.photo() }]);
    make.band({}, ['own/words', { text: 'She cheats at rummy and has never once admitted it.' }]);
  }
  if (size > 2) {
    make.band({ way: 'grid', wide: 3 }, ['own/pictures', make.pictures(6)]);
    make.band({}, [
      'own/list',
      make.list('Dogs, in order', [
        ['Bless', { note: 'bit the postman, once', picture: 'x' }],
        ['Karo', { note: 'afraid of the postman', picture: 'x' }],
        ['Bless the second', { note: 'loved the postman', picture: 'x' }],
      ]),
    ]);
    make.band({}, ['small/how-are-we-related', {}]);
    make.band({}, [
      'own/player',
      { link: 'https://example.com/waltz', title: 'The kitchen waltz' },
    ]);
  }
  return make.page;
}

const WHO: readonly [string, (size: Size) => PageLike, Record<Size, readonly string[]>][] = [
  ['bakery', bakery, { 1: ['list-shown', 'hours-shown'], 2: [], 3: [] }],
  ['nights', nights, { 1: ['list-shown'], 2: ['song-shown'], 3: [] }],
  ['radios', radios, { 1: ['list-shown'], 2: [], 3: [] }],
  ['choir', choir, { 1: ['come-alone', 'what-we-need'], 2: ['what-we-need'], 3: [] }],
  ['nursery', nursery, { 1: ['list-shown', 'hours-shown'], 2: [], 3: [] }],
  ['rider', rider, { 1: ['list-shown'], 2: ['links-shown'], 3: ['links-shown'] }],
  ['translator', translator, { 1: [], 2: ['love-shown'], 3: [] }],
  [
    'present',
    present,
    { 1: ['gift-together', 'gift-first-noticed'], 2: ['gift-first-noticed'], 3: [] },
  ],
];

export const PANEL: readonly PanelPage[] = WHO.flatMap(([id, make, needs]) =>
  ([1, 2, 3] as const).map((size) => ({
    id: `${id}-${size}`,
    size,
    page: make(size),
    today: '2027-01-02',
    needs: needs[size],
  })),
);
