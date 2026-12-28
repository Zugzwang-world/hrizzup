import type { Band, FileFacts, Json, Page, Thing } from '@hrizzup/page';
import { type Answers, host } from './answers.ts';

/**
 * Three first pages from the answers, plainly made: three shapes in three looks. It stands here until the first-page maker does this
 * with the whole shelf. Nothing on them is invented: every word is the person's own, or an open question to them.
 */
type Colours = Page['look']['colours'];
type Piece = {
  is: string;
  fill: { [key: string]: Json };
  look?: { [key: string]: Json };
  span?: 1 | 2 | 3 | 4;
};
type Lines = Partial<Omit<Band, 'id' | 'room' | 'way'>> & { way: Band['way']; things: Piece[] };
type Draft = {
  look: Partial<Page['look']> & Pick<Page['look'], 'colours' | 'text'>;
  bands: Lines[];
};

const PALETTES: readonly Colours[] = [
  ['#f5d547', '#fff8d6', '#16130a', '#c22f1b', '#16130a'],
  ['#dfe5dc', '#ffffff', '#15231c', '#1f6f4a', '#a63d22'],
  ['#1d2b4f', '#28396a', '#f6efe0', '#ffb454', '#f28b82'],
  ['#e8492e', '#ffe9df', '#1c0d09', '#1c0d09', '#ffe9df'],
  ['#f3ede2', '#ffffff', '#221c16', '#7a4b16', '#2d5a72'],
  ['#0f1512', '#1b2520', '#eaf3ec', '#7fe0a2', '#ffd166'],
  ['#b9d3ee', '#eef5fb', '#0f1c2e', '#0f3d91', '#a8321e'],
  ['#f0c7d4', '#fff3f6', '#2b1020', '#8c1d4a', '#23404a'],
  ['#ffffff', '#f1f1ee', '#111111', '#d1331a', '#1a4fd1'],
];
const LETTERS: readonly Page['look']['text'][] = [
  'news',
  'grotesk',
  'slab',
  'narrow',
  'serif',
  'typewriter',
  'round',
];

/** "Chess", "Bread", "The sea" as one line: "Chess, bread and the sea". */
export function together(words: readonly string[]): string {
  const small = words.map((word, at) =>
    at === 0 || !/^[A-Z][a-z]/.test(word) ? word : word.charAt(0).toLowerCase() + word.slice(1),
  );
  const last = small.at(-1);
  if (small.length < 2 || !last) return small.join('');
  return `${small.slice(0, -1).join(', ')} and ${last}`;
}

const title = (text: Json, size: string, under?: Json): Piece => ({
  is: 'own/title',
  fill: { text, ...(under ? { under } : {}) },
  look: { size },
});
const words = (text: string, as = 'plain'): Piece => ({
  is: 'own/words',
  fill: { text },
  look: { as },
});

/** What each page is made of, whatever its shape: only what is there. */
function given(answers: Answers) {
  const { link, files, words: own, gift, loves } = answers;
  return {
    photo: files.map(
      (picture): Piece => ({ is: 'own/picture', fill: { picture }, look: { shape: 'own' } }),
    ),
    link: link
      ? [
          {
            is: 'own/link',
            fill: { to: link, says: host(link) },
            look: { as: 'button' },
          } satisfies Piece,
        ]
      : [],
    own: own ? [words(own, 'lead')] : [],
    line: gift ? `from ${gift.from}` : together(loves.slice(0, 4)),
  };
}

/** The name fills the window; everything else comes quietly under it. */
function front(answers: Answers): Lines[] {
  const { photo, link, own, line } = given(answers);
  return [
    {
      way: 'full',
      ground: { sort: 'plain', is: 'accent' },
      things: [title(answers.name, 'huge', line || undefined)],
    },
    ...(photo.length || own.length
      ? [
          {
            way: photo.length && own.length ? ('side' as const) : ('one' as const),
            things: [...photo, ...own],
          },
        ]
      : []),
    ...answers.loves.map(
      (love, at): Lines => ({
        way: 'one',
        air: 'close',
        things: [
          {
            ...title(love, 'big'),
            look: { size: 'big', align: ['left', 'right', 'middle'][at % 3] ?? 'left' },
          },
        ],
      }),
    ),
    ...(link.length ? [{ way: 'one' as const, air: 'far' as const, things: link }] : []),
  ];
}

/** One long sheet, read from top to bottom like a letter. */
function letter(answers: Answers): Lines[] {
  const { photo, link, own } = given(answers);
  const loves = answers.loves.length ? [words(`${together(answers.loves)}.`, 'lead')] : [];
  return [
    { way: 'one', air: 'far', things: [...own, ...(own.length ? [] : loves)] },
    ...(photo.length ? [{ way: 'one' as const, edge: 'window' as const, things: photo }] : []),
    {
      way: 'one',
      air: 'far',
      things: [...(own.length ? loves : []), title(answers.name, 'normal'), ...link],
    },
  ].filter((band) => band.things.length > 0) as Lines[];
}

/** A list on a wall: the name small, and what somebody loves as large as a menu. */
function menu(answers: Answers): Lines[] {
  const { photo, link, own, line } = given(answers);
  const list: Piece[] = answers.loves.length
    ? [
        {
          is: 'own/list',
          fill: { items: answers.loves.map((name, at) => ({ id: `i_${at + 1}`, name })) },
          look: { as: 'columns' },
          span: 4,
        },
      ]
    : [];
  return [
    {
      way: 'side',
      wide: 2,
      things: [
        title(answers.name, 'big', answers.gift ? line : undefined),
        ...(photo.length ? photo : own),
      ],
    },
    ...(list.length
      ? [{ way: 'one' as const, ground: { sort: 'plain' as const, is: 'ink' }, things: list }]
      : []),
    ...(photo.length && own.length
      ? [{ way: 'one' as const, air: 'far' as const, things: own }]
      : []),
    ...(link.length ? [{ way: 'one' as const, things: link }] : []),
  ];
}

function lay(answers: Answers, at: number, { look, bands }: Draft): Page {
  const things: Thing[] = [];
  const laid = bands.map(({ things: pieces, ...band }, one): Band => {
    const id = `b_first${at}${one + 1}`;
    for (const { look: how = {}, ...piece } of pieces) {
      things.push({
        id: `t_first${at}${String(things.length + 1).padStart(2, '0')}`,
        band: id,
        ver: 1,
        ...piece,
        look: how,
      });
    }
    return { id, room: '', ...band };
  });
  return {
    v: 2,
    kind: answers.kind,
    name: answers.name,
    line: given(answers).line,
    facts: { for: answers.for, loves: answers.loves },
    lists: [],
    rooms: [],
    look: {
      ground: { sort: 'plain' },
      light: 'day',
      letters: { way: 'plain', set: 'plain' },
      hand: 'annie',
      tie: 'bare',
      dials: { night: 50, messy: 50, loud: 50, worn: 50 },
      ...look,
    },
    bands: laid,
    things,
    open: false,
    ...(answers.gift
      ? { gift: { ...answers.gift, ...(answers.words ? { words: answers.words } : {}) } }
      : {}),
  };
}

/** Three pages that differ in shape and look. The same answers and the same `round` always give the same three. */
export async function firstPages(
  answers: Answers,
  _files: Readonly<Record<string, FileFacts>>,
  round: number,
): Promise<readonly [Page, Page, Page]> {
  const make = (at: 0 | 1 | 2, shape: (answers: Answers) => Lines[]) => {
    const turn = round * 3 + at;
    return lay(answers, at, {
      look: {
        colours:
          PALETTES[(turn * 2 + (turn > 4 ? 1 : 0)) % PALETTES.length] ?? (PALETTES[0] as Colours),
        text: LETTERS[(turn * 3) % LETTERS.length] ?? 'news',
      },
      bands: shape(answers),
    });
  };
  return [make(0, front), make(1, letter), make(2, menu)];
}
