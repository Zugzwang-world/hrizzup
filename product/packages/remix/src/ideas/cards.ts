import type { FileFacts } from '@hrizzup/page';
import { dress } from '../dress.ts';
import { GROUNDS, type GroundName, HANDS, type HandName } from '../look.ts';
import type { Band, Page, Thing } from '../page.ts';
import { PAINTS } from '../paints.ts';
import type { SaidMove } from '../vocabulary.ts';

/** The page as somebody sees it who holds a card in their hand, and a coin to toss. */
export type Table = {
  readonly page: Page;
  /** The parts of the first page, from top to bottom, with what a visitor sees in them. */
  readonly parts: readonly { readonly band: Band; readonly things: readonly Thing[] }[];
  readonly title?: Thing;
  /** Pictures that stand by themselves. */
  readonly pictures: readonly Thing[];
  readonly words: readonly Thing[];
  /** Things that show a list, and what is in it. */
  readonly lists: readonly { readonly thing: Thing; readonly entries: readonly string[] }[];
  /** Every photo on the page, wherever it lies. */
  readonly photos: readonly string[];
  readonly files: Readonly<Record<string, FileFacts>>;
  readonly one: <T>(from: readonly T[]) => T;
  readonly between: (low: number, high: number) => number;
};

/** What a card asks for that only a person can bring. */
export type Asks = 'photo' | 'words' | 'song' | 'entry' | 'drawing';

/** One card: a sentence, and the ways of doing it. The same card comes out differently the next time. */
export type DeckCard = {
  readonly id: string;
  readonly says: string;
  /** What helps: what to bring, or why nothing is to be seen yet. */
  readonly hint?: string;
} & (
  | {
      readonly ways: readonly ((at: Table) => readonly (SaidMove | undefined)[] | undefined)[];
      /** It takes something from the shelf for a thing that shows a list. */
      readonly shelf?: true;
    }
  | { readonly asks: Asks; readonly hint: string }
);

type Move<Do extends SaidMove['do']> = Omit<Extract<SaidMove, { do: Do }>, 'do'>;
const look = (to: Move<'look'>): SaidMove => ({ do: 'look', ...to });
const light = (to: Move<'light'>): SaidMove => ({ do: 'light', ...to });
const band = (to: Move<'band'>): SaidMove => ({ do: 'band', ...to });
const place = (on: string, where: string): SaidMove => ({ do: 'place', on, where });
const set = (thing: Thing | undefined, to: Record<string, unknown>): SaidMove | undefined =>
  thing && look({ on: thing.id, set: to });

/** What tape and pins can hold. Words, links and hours would only float in them. */
const HELD = /^(own\/(picture|pictures|cut|ink|player|link)$|small\/|core\/)/;
const holdable = ({ parts }: Table) =>
  parts.flatMap(({ things }) => things.filter((one) => HELD.test(one.is))).slice(0, 12);
const tied = (at: Table, tie: () => string): SaidMove[] =>
  holdable(at).map((one) => look({ on: one.id, tie: tie() }));

const grounds = (sort: string): GroundName[] =>
  (Object.keys(GROUNDS) as GroundName[]).filter((name) => GROUNDS[name].sort === sort);
/** A photo they laid under everything is theirs and stays. */
const ground = ({ page, one }: Table, ...names: GroundName[]) =>
  page.look.ground.file ? {} : { ground: one(names) };

const TITLED = [
  'print',
  'paint',
  'chrome',
  'glitter',
  'bulbs',
  'cut',
  'sticker',
  'pixels',
] as const;
const partOf = ({ parts }: Table, thing: Thing) =>
  parts.find((part) => part.things.includes(thing));
/** Parts with so many things in them. A part that stands on a photo of theirs keeps it. */
const partsWith = ({ parts }: Table, least: number) =>
  parts.filter((part) => part.things.length >= least);
const free = (part: Table['parts'][number]) => !part.band.ground?.file;

/** A line the way a hand draws it: from left to right, never quite straight. */
function line({ between }: Table, from: number, to: number, y: number, wild: number): string {
  const n = 9;
  return Array.from({ length: n }, (_, i) => {
    const x = from + ((to - from) * i) / (n - 1) + (i % (n - 1) ? between(-12, 12) : 0);
    return `${Math.round(x)} ${Math.round(y + between(-wild, wild))}`;
  }).join(' ');
}

export const DECK: readonly DeckCard[] = [
  {
    id: 'huge',
    says: 'Make one thing enormous.',
    ways: [
      ({ title, one }) => [set(title, { size: 'huge', align: one(['left', 'middle']) })],
      ({ pictures, one }) =>
        pictures.length ? [place(one(pictures).id, 'full screen')] : undefined,
      ({ words, one }) =>
        words.length ? [set(one(words), { size: 'big', as: 'lead' })] : undefined,
    ],
  },
  {
    id: 'second-first',
    says: 'Start with the second thing.',
    ways: [
      ({ parts }) => (parts[1] ? [place(parts[1].band.id, 'first')] : undefined),
      ({ parts }) => {
        const [first, second] = parts[0]?.things ?? [];
        return first && second && parts[0]?.band.way !== 'free'
          ? [place(second.id, `above ${first.id}`)]
          : undefined;
      },
    ],
  },
  {
    id: 'half',
    says: 'Say half of it here. The rest gets a page of its own.',
    ways: [
      ({ parts, one }) => {
        const later = parts.slice(Math.max(2, Math.ceil(parts.length / 2)));
        const things = later.flatMap((part) => part.things).slice(0, 12);
        return things.length
          ? [
              {
                do: 'room',
                name: one(['The rest', 'Further in', 'More of it']),
                with: things.map((thing) => thing.id),
              },
            ]
          : undefined;
      },
    ],
  },
  {
    id: 'lights-off',
    says: 'Turn off the light.',
    ways: [
      ({ between }) => [light({ to: 'night', night: between(82, 96) })],
      () => [light({ to: 'night', night: 90 }), look({ letters: 'bulbs' })],
      ({ between }) => [light({ to: 'dusk', night: between(62, 74) })],
    ],
  },
  {
    id: 'early',
    says: 'It is six in the morning.',
    ways: [
      (at) => [
        light({ to: 'day', night: 8 }),
        look({
          colours: ['#edf0ec', '#ffffff', '#2b3944', '#e07a3f', '#87a5b6'],
          ...ground(at, 'fine', 'linen', 'plaster'),
        }),
      ],
      (at) => [
        light({ to: 'dusk', night: 34 }),
        look({
          colours: ['#e9dcd6', '#f7efe9', '#37303f', '#d9655a', '#7d86a8'],
          ...ground(at, 'fine', 'plaster'),
        }),
      ],
    ],
  },
  {
    id: 'pen',
    says: 'Write it with a pen.',
    ways: [
      ({ words, one }) => {
        const hand = one(Object.keys(HANDS) as HandName[]);
        return words.length
          ? [look({ hand }), ...words.slice(0, 2).map((thing) => set(thing, { as: 'hand' }))]
          : undefined;
      },
    ],
  },
  {
    id: 'table',
    says: 'Put it on the table.',
    ways: [
      (at) => {
        const all = partsWith(at, 2).filter((part) => free(part) && part.things.length <= 8);
        return all.length
          ? [
              band({
                on: at.one(all).band.id,
                way: 'free',
                ground: at.one([...grounds('wood'), 'linen', 'gingham']),
              }),
            ]
          : undefined;
      },
      (at) => {
        const things = [...at.pictures.slice(0, 3), ...at.words.slice(0, 2)];
        return things.length > 1
          ? [
              band({
                with: things.map((thing) => thing.id),
                way: 'free',
                ground: at.one(grounds('wood')),
              }),
              ...things
                .filter((thing) => HELD.test(thing.is))
                .map((thing) => look({ on: thing.id, tie: at.one(['bare', 'frame', 'tape']) })),
            ]
          : undefined;
      },
    ],
  },
  {
    id: 'wall',
    says: 'Hang it on the wall.',
    ways: [
      (at) => {
        const all = at.parts.filter(
          (part) => free(part) && part.things.some((one) => HELD.test(one.is)),
        );
        if (!all.length) return undefined;
        const { band: on, things } = at.one(all);
        const tie = at.one(['frame', 'pin']);
        return [
          band({ on: on.id, ground: at.one(grounds('wall')), edge: 'window', air: 'far' }),
          ...things
            .filter((one) => HELD.test(one.is))
            .slice(0, 12)
            .map((one) => look({ on: one.id, tie })),
        ];
      },
    ],
  },
  {
    id: 'alone',
    says: 'Give one thing a room to itself.',
    ways: [
      (at) => {
        const all = partsWith(at, 2).flatMap((part) => part.things);
        return all.length
          ? [band({ with: [at.one(all).id], way: 'full', air: 'far', edge: 'window' })]
          : undefined;
      },
      ({ parts, one }) => {
        const all = parts.filter((part) => part.things.length === 1);
        return all.length
          ? [band({ on: one(all).band.id, way: 'full', air: 'far', edge: 'window' })]
          : undefined;
      },
    ],
  },
  {
    id: 'whisper',
    says: 'Say it more quietly.',
    ways: [
      ({ title, between }) => [
        light({ loud: between(3, 14) }),
        look({ letters: 'plain' }),
        set(title, { size: 'small' }),
      ],
      ({ title, one }) => [
        light({ loud: 10, messy: 20 }),
        look({ letters: 'plain', text: one(['serif', 'typewriter']) }),
        set(title, { size: 'normal', align: 'left' }),
      ],
    ],
  },
  {
    id: 'shout',
    says: 'Say it so that the neighbours hear.',
    ways: [
      ({ title, one }) => [
        light({ loud: 96 }),
        look({ letters: one(['print', 'paint']), text: 'narrow' }),
        set(title, { size: 'huge', align: 'middle' }),
      ],
      ({ title, one }) => [
        light({ loud: 90, to: 'night' }),
        look({ letters: one(['bulbs', 'chrome']), text: 'grotesk' }),
        set(title, { size: 'huge' }),
      ],
    ],
  },
  {
    id: 'older',
    says: 'Make it older than you are.',
    ways: [
      (at) => [
        light({ worn: at.between(84, 98) }),
        look({ text: at.one(['typewriter', 'news']), ...ground(at, 'creased', 'laid') }),
      ],
      (at) => [
        light({ worn: at.between(84, 98) }),
        look({ letters: 'print', text: 'slab', ...ground(at, 'cracked', 'shed', 'leather') }),
      ],
    ],
  },
  {
    id: 'new',
    says: 'It opened this morning.',
    ways: [
      (at) => [
        light({ worn: 0, messy: 6 }),
        look({ letters: 'plain', text: at.one(['grotesk', 'round']) }),
        ...tied(at, () => 'bare'),
      ],
    ],
  },
  {
    id: 'untidy',
    says: 'Stop tidying up.',
    ways: [
      (at) => {
        const some = tied(at, () => at.one(['tape', 'tape', 'pin']));
        return some.length ? [light({ messy: at.between(80, 95) }), ...some] : undefined;
      },
    ],
  },
  {
    id: 'ruler',
    says: 'Use a ruler.',
    ways: [
      (at) => [
        light({ messy: 0 }),
        look({ text: at.one(['mono', 'grotesk']) }),
        set(at.title, { align: 'left' }),
        ...tied(at, () => 'bare'),
      ],
    ],
  },
  {
    id: 'two-colours',
    says: 'Two colours are enough.',
    ways: [
      ({ page }) => [look({ colours: [page.look.colours[0], page.look.colours[2]] })],
      ({ page }) => [look({ colours: ['#f7f5ef', page.look.colours[3]] })],
      ({ page }) => [look({ colours: [page.look.colours[3], '#fbf8f0'] })],
    ],
  },
  {
    id: 'inside-out',
    says: 'Turn the colours inside out.',
    ways: [
      ({ page: { look: now } }) => {
        const [ground, , ink, accent, second] = now.colours;
        return [look({ colours: [ink, ground, accent, second] })];
      },
    ],
  },
  {
    id: 'lean',
    says: 'Let one thing lie on another.',
    ways: [
      ({ pictures, words, one }) => {
        if (!pictures.length || !words.length) return undefined;
        const [photo, text] = [one(pictures), one(words)];
        return [
          band({ with: [photo.id, text.id], way: 'free' }),
          place(photo.id, 'bigger'),
          look({ on: text.id, tie: one(['tape', 'pin', 'clip']) }),
          place(text.id, `on ${photo.id}, turned a little`),
        ];
      },
      ({ pictures, one }) => {
        const [under, over] = pictures;
        return under && over
          ? [
              band({ with: [under.id, over.id], way: 'free' }),
              place(under.id, 'bigger'),
              place(over.id, `on ${under.id}, turned a little`),
              look({ on: over.id, tie: one(['tape', 'pin']) }),
            ]
          : undefined;
      },
    ],
  },
  {
    id: 'shoulders',
    says: 'Let them stand shoulder to shoulder.',
    ways: [
      (at) => {
        const all = partsWith(at, 2).filter((part) => part.things.some((one) => HELD.test(one.is)));
        return all.length
          ? [band({ on: at.one(all).band.id, way: 'strip', edge: 'window' })]
          : undefined;
      },
      ({ parts }) => {
        const things = parts
          .slice(1)
          .flatMap((part) => part.things)
          .slice(0, 8);
        return things.length > 2
          ? [band({ with: things.map((one) => one.id), way: 'strip', edge: 'window' })]
          : undefined;
      },
    ],
  },
  {
    id: 'best-last',
    says: 'Keep the best for the end.',
    ways: [
      (at) => {
        const part = at.pictures.length ? partOf(at, at.one(at.pictures)) : undefined;
        return part && part !== at.parts.at(-1)
          ? [
              place(part.band.id, 'last'),
              ...(part.things.length === 1
                ? [band({ on: part.band.id, way: 'full', edge: 'window' })]
                : [band({ on: part.band.id, air: 'far' })]),
            ]
          : undefined;
      },
      (at) => {
        const part = at.lists[0] && partOf(at, at.lists[0].thing);
        return part && part !== at.parts.at(-1)
          ? [place(part.band.id, 'last'), band({ on: part.band.id, air: 'far' })]
          : undefined;
      },
    ],
  },
  {
    id: 'name-last',
    says: 'Say your name last.',
    ways: [
      (at) => {
        const part = at.title && partOf(at, at.title);
        return part && at.parts.length > 1 ? [place(part.band.id, 'last')] : undefined;
      },
      (at) => {
        const part = at.title && partOf(at, at.title);
        const last = part?.things.at(-1);
        return at.title && last && last !== at.title && part?.band.way !== 'free'
          ? [place(at.title.id, `below ${last.id}`)]
          : undefined;
      },
    ],
  },
  {
    id: 'empty',
    says: 'Leave more room than you think.',
    ways: [
      ({ parts }) =>
        parts.slice(0, 12).map((part) => band({ on: part.band.id, air: 'far', edge: 'page' })),
      ({ parts }) =>
        parts
          .filter((part) => part.things.length === 1)
          .slice(0, 3)
          .map((part) => band({ on: part.band.id, way: 'full', air: 'far' })),
    ],
  },
  {
    id: 'crowd',
    says: 'Fill the window until nothing more fits.',
    ways: [
      (at) => {
        const all = partsWith(at, 3);
        return all.length
          ? [
              band({
                on: at.one(all).band.id,
                way: 'grid',
                wide: at.one([3, 4]),
                air: 'close',
                edge: 'window',
              }),
            ]
          : undefined;
      },
      ({ parts, one }) => {
        const things = parts
          .slice(1)
          .flatMap((part) => part.things)
          .slice(0, 12);
        return things.length > 2
          ? [
              band({
                with: things.map((thing) => thing.id),
                way: 'grid',
                wide: one([3, 4]),
                air: 'close',
                edge: 'window',
              }),
            ]
          : undefined;
      },
    ],
  },
  {
    id: 'one-out',
    says: 'Take one thing out of the list and show it alone.',
    ways: [
      ({ lists, one }) => {
        if (!lists.length) return undefined;
        const { thing, entries } = one(lists);
        return entries.length > 1
          ? [{ do: 'piece', on: thing.id, take: one(entries), where: one(['first', 'last']) }]
          : undefined;
      },
    ],
  },
  {
    id: 'on-the-photo',
    says: 'Write on the photo.',
    ways: [
      (at) => {
        const part = at.parts.find(
          ({ band: { ground }, things }) =>
            !ground?.file &&
            things.length <= 3 &&
            things.some((one) => one === at.title || at.words.includes(one)),
        );
        if (!part) return undefined;
        const photos = at.photos.filter((id) => !JSON.stringify(part.things).includes(id));
        return photos.length
          ? [
              band({
                on: part.band.id,
                way: 'full',
                edge: 'window',
                ground: { sort: 'photo', file: at.one(photos) },
              }),
            ]
          : undefined;
      },
    ],
  },
  {
    id: 'made-of',
    says: 'Make your name out of something.',
    ways: [
      ({ title, one }) =>
        title ? [look({ letters: one(TITLED) }), set(title, { size: one(['big', 'huge']) })] : [],
    ],
  },
  {
    id: 'newspaper',
    says: 'Fold it like a newspaper.',
    ways: [
      (at) => {
        const things = at.parts
          .slice(1)
          .flatMap((part) => part.things)
          .slice(0, 6);
        return things.length > 1
          ? [
              look({ text: 'news', letters: at.one(['plain', 'print']), ...ground(at, 'fine') }),
              band({
                with: things.map((one) => one.id),
                way: 'side',
                wide: things.length > 3 ? 3 : 2,
              }),
            ]
          : undefined;
      },
      (at) => {
        const all = partsWith(at, 2);
        return all.length
          ? [
              look({ text: 'news', ...ground(at, 'fine', 'laid') }),
              band({ on: at.one(all).band.id, way: 'side', wide: 2 }),
            ]
          : undefined;
      },
    ],
  },
  {
    id: 'underline',
    says: 'Draw a line under it.',
    ways: [
      (at) =>
        at.title && partOf(at, at.title)?.band.way !== 'free'
          ? [
              {
                do: 'draw',
                lines: [
                  { pen: 'brush', colour: 3, path: line(at, 20, at.between(620, 960), 40, 14) },
                ],
                tall: 90,
                shows: 'A line under the name',
                where: `below ${at.title.id}`,
              },
            ]
          : undefined,
      (at) => {
        const under = at.words.find((one) => partOf(at, one)?.band.way !== 'free');
        const long = at.between(420, 900);
        return under
          ? [
              {
                do: 'draw',
                lines: [
                  { pen: 'marker', colour: 4, path: line(at, 30, long, 34, 8) },
                  { pen: 'marker', colour: 4, path: line(at, 60, long - 90, 74, 8) },
                ],
                tall: 110,
                shows: 'Two lines under the words',
                where: `below ${under.id}`,
              },
            ]
          : undefined;
      },
    ],
  },
  {
    id: 'becomes-a-thing',
    says: 'Let the list become a thing.',
    shelf: true,
    ways: [],
  },
  {
    id: 'whatever-holds',
    says: 'Hold it with whatever lies around.',
    ways: [
      (at) => {
        const ties = ['tape', 'pin', 'clip', 'stitch', 'frame'];
        let n = Math.floor(at.between(0, 5));
        return tied(at, () => ties[n++ % ties.length] as string);
      },
    ],
  },
  {
    id: 'one-crooked',
    says: 'One of them hangs crooked.',
    ways: [
      (at) => {
        const all = holdable(at);
        if (!all.length) return undefined;
        const on = at.one(all).id;
        return [
          look({ on, tie: at.one(['pin', 'tape', 'frame']) }),
          light({ on, messy: at.between(86, 100) }),
        ];
      },
    ],
  },
  {
    id: 'borrowed-colours',
    says: 'Borrow the colours from somewhere you have been.',
    ways: [
      ({ photos, files, one }) => {
        const all = photos.flatMap((id) => {
          const { colours } = files[id] ?? {};
          return colours && colours.length > 2 ? [colours] : [];
        });
        return all.length ? [look({ colours: one(all).slice(0, 12) })] : undefined;
      },
      ({ one }) => [look({ colours: [...one(PAINTS).five] })],
    ],
  },
  {
    id: 'small-print',
    says: 'Make the small print large.',
    ways: [
      ({ words }) => [set(words.at(-1), { size: 'big', as: 'lead' })],
      ({ parts }) => {
        const links = parts.flatMap((part) => part.things).find((one) => one.is === 'own/links');
        return links ? [set(links, { as: 'buttons' }), place(links.id, 'first')] : undefined;
      },
      ({ parts }) => {
        const facts = parts.flatMap((part) => part.things).find((one) => one.is === 'own/facts');
        return facts ? [band({ with: [facts.id], way: 'full' })] : undefined;
      },
    ],
  },
  {
    id: 'your-day',
    says: 'Let it get dark when it gets dark at your place.',
    hint: 'By day nothing changes. Look again tonight.',
    // a page its maker made dark stays as it is by night
    ways: [
      ({ page: { look } }) =>
        dress(look, { hour: 23 }).ground === dress({ ...look, light: 'hour' }, { hour: 23 }).ground
          ? undefined
          : [light({ to: 'hour' })],
    ],
  },
  {
    id: 'rain',
    says: 'Make it smell of rain.',
    asks: 'photo',
    hint: 'A photo of something wet, taken today.',
  },
  {
    id: 'hands',
    says: 'Show your hands.',
    asks: 'photo',
    hint: 'Doing what they do all day. Your face can stay out of it.',
  },
  {
    id: 'unfinished',
    says: 'Put in something that isn’t finished.',
    asks: 'photo',
    hint: 'What lies half done on your table.',
  },
  {
    id: 'never-sell',
    says: 'What would you never give away?',
    asks: 'entry',
    hint: 'Put it in the list all the same.',
  },
  {
    id: 'yesterday',
    says: 'Write down what somebody said yesterday.',
    asks: 'words',
    hint: 'One sentence, the way they said it.',
  },
  {
    id: 'wrong-hand',
    says: 'Draw it with the wrong hand.',
    asks: 'drawing',
    hint: 'It is better than you think.',
  },
];
export const isActing = (card: DeckCard): card is Extract<DeckCard, { ways: unknown }> =>
  'ways' in card;
