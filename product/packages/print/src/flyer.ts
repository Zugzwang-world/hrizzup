import type { Matter, Shot, Table } from './matter.ts';
import type { Part, Sheet, Tone } from './sheet.ts';

/**
 * The A4 flyer. One large thing, the name, what somebody needs to know, and a code that opens the page. Each way below says what it
 * needs from a page and how well it suits it; a page gets those that suit it best first, and never two alike in a row.
 */

/** Nothing is printed nearer to the edge of the paper: most printers can't. */
export const EDGE = 5;
const PAD = 11;
/** The width of the sheet inside its edges. */
const WIDE = 200;

/** The colour of the upper half, where a sheet is made of two. */
const HALVES: readonly Tone[] = ['accent', 'ink', 'second', 'ground'];

type Asked = { matter: Matter; shot: (from?: number) => Shot | undefined; round: number };
type Way = {
  way: string;
  /** How well it suits this page. Nothing: it can't be made from it. */
  suits: (matter: Matter) => number;
  /** The colours it looks good on, the best first. */
  tones: readonly Tone[];
  /** Whether its large thing is drawn in black, so it needs something light behind it. */
  inBlack?: (matter: Matter) => boolean;
  lay: (asked: Asked) => Omit<Sheet, 'way' | 'tone' | 'edge'>;
};

/** What stands at the foot of every flyer: where, when, how, and the code beside it. */
const foot = ({ facts }: Matter): Part => ({
  is: 'columns',
  at: 'between',
  across: 'end',
  gap: 8,
  parts: [
    { is: 'rows', gap: 5, grow: 1, parts: [{ is: 'facts', facts, size: 4.8 }, { is: 'made' }] },
    {
      is: 'rows',
      gap: 2,
      across: 'end',
      parts: [
        { is: 'code', wide: 36 },
        { is: 'address', size: 4.8 },
      ],
    },
  ],
});

/** The name and what it is, where something else is the large thing. */
const who = ({ name, line }: Matter, size: number): Part => ({
  is: 'rows',
  gap: size * 0.25,
  parts: [
    { is: 'words', text: name, size, strong: true, as: 'name' },
    ...(line ? [{ is: 'words', text: line, size: size * 0.62, soft: true } as const] : []),
  ],
});

/** The name over a sheet whose large thing is something else: on one line, or on two where one would make it small. */
const heading = ({ name }: Matter, tall: number): Part => ({
  is: 'large',
  text: name,
  most: name.length > 26 ? 2 : 1,
  tall,
  as: 'name',
});

/** The line in a narrow column: a long one is set smaller there, before everything around it has to be. */
const beside = ({ line }: Matter, size: number) => (line.length > 120 ? size * 0.76 : size);

const large = (shots: readonly Shot[]) => shots.filter(({ most, cut }) => most >= 150 && !cut);

/** The list that says most on paper: with days or prices first, and long enough to be one. */
export function programme(tables: readonly Table[]): Table | undefined {
  const worth = ({ rows }: Table) =>
    rows.length < 3 ? 0 : 1 + rows.filter(({ when, price }) => when || price).length / rows.length;
  const [best] = tables.toSorted((a, b) => worth(b) - worth(a));
  return best && worth(best) > 0 ? { ...best, rows: best.rows.slice(0, 9) } : undefined;
}

const dated = (matter: Matter) =>
  programme(matter.tables)?.rows.some(({ when, price }) => when || price) ?? false;

const WAYS: readonly Way[] = [
  {
    way: 'poster',
    suits: ({ name, shout }) => ((shout || name).length <= 32 ? 70 : 45),
    tones: ['ground', 'accent', 'second', 'white'],
    lay: ({ matter }) => ({
      pad: PAD,
      gap: 10,
      parts: [
        {
          is: 'poster',
          text: matter.shout || matter.name,
          grow: 1,
          ...(matter.shout ? {} : { as: 'name' }),
        },
        matter.shout ? who(matter, 9) : { is: 'words', text: matter.line, size: 7.5 },
        { is: 'line' },
        foot(matter),
      ],
    }),
  },
  {
    way: 'photograph',
    suits: ({ shots }) => (large(shots).length > 0 ? 82 : 0),
    tones: ['white', 'paper', 'ground', 'ink'],
    lay: ({ matter, shot }) => {
      const picture = shot() as Shot;
      const words: Part[] = [
        { is: 'large', text: matter.name, most: 2, tall: 44, as: 'name' },
        { is: 'words', text: matter.line, size: 7 },
        foot(matter),
      ];
      // One that is sharp from edge to edge runs from edge to edge; a smaller one stands over the words, as wide as they are.
      return picture.most >= WIDE
        ? {
            pad: 0,
            gap: 0,
            parts: [
              { is: 'picture', shot: picture, grow: 1 },
              { is: 'rows', pad: PAD, gap: 5, parts: words },
            ],
          }
        : { pad: PAD, gap: 6, parts: [{ is: 'picture', shot: picture, grow: 1 }, ...words] };
    },
  },
  {
    way: 'pictures',
    suits: ({ shots }) => (shots.length >= 4 ? 78 + Math.min(4, shots.length - 4) : 0),
    tones: ['paper', 'white', 'ground', 'second'],
    lay: ({ matter }) => {
      const shots = matter.shots.slice(
        0,
        matter.shots.length >= 9 ? 9 : matter.shots.length >= 6 ? 6 : 4,
      );
      return {
        pad: PAD,
        gap: 8,
        parts: [
          heading(matter, 40),
          { is: 'pictures', shots, columns: shots.length === 4 ? 2 : 3, grow: 1 },
          { is: 'words', text: matter.line, size: 7 },
          foot(matter),
        ],
      };
    },
  },
  {
    way: 'programme',
    suits: (matter) => (dated(matter) ? 76 : programme(matter.tables) ? 58 : 0),
    tones: ['paper', 'white', 'second', 'ground'],
    lay: ({ matter }) => {
      const { name, rows } = programme(matter.tables) as Table;
      return {
        pad: PAD,
        gap: 8,
        parts: [
          heading(matter, 44),
          { is: 'words', text: matter.line, size: 7, soft: true },
          { is: 'table', name, rows, grow: 1 },
          foot(matter),
        ],
      };
    },
  },
  {
    way: 'drawing',
    suits: ({ drawings, shots }) =>
      drawings.length > 0 ? 80 : shots.some(({ cut, most }) => cut && most >= 90) ? 74 : 0,
    tones: ['second', 'accent', 'ground', 'white'],
    inBlack: ({ drawings }) => drawings.length === 0,
    lay: ({ matter, round }) => {
      const drawing = matter.drawings[round % Math.max(1, matter.drawings.length)];
      const cut = matter.shots.find((shot) => shot.cut);
      return {
        pad: PAD,
        gap: 9,
        parts: [
          drawing
            ? { is: 'drawing', drawing, grow: 1 }
            : { is: 'picture', shot: cut as Shot, whole: true, grow: 1 },
          { is: 'large', text: matter.name, most: 2, tall: 52, as: 'name' },
          { is: 'words', text: matter.line, size: 7 },
          foot(matter),
        ],
      };
    },
  },
  {
    way: 'said',
    suits: ({ said }) => (said ? 64 : 0),
    tones: ['ink', 'second', 'accent', 'white'],
    lay: ({ matter }) => ({
      pad: PAD,
      gap: 9,
      parts: [
        { is: 'large', text: matter.said, most: 12, grow: 1 },
        { is: 'line' },
        who(matter, 8),
        foot(matter),
      ],
    }),
  },
  {
    way: 'to tear off',
    suits: ({ kind, asks }) => (kind === 'person' ? 60 : 48) + Math.min(asks.length, 3) * 4,
    tones: ['white'],
    // What is offered comes first and large, then who offers it: so a notice is read from the other side of the street.
    lay: ({ matter }) => ({
      pad: 0,
      gap: 0,
      parts: [
        {
          is: 'rows',
          pad: PAD,
          gap: 9,
          grow: 1,
          parts: [
            { is: 'large', text: matter.line || matter.name, most: 6, grow: 1, as: 'name' },
            ...(matter.asks.length > 1
              ? [
                  {
                    is: 'table',
                    name: '',
                    rows: matter.asks.slice(0, 4).map((name) => ({ name })),
                  } as const,
                ]
              : matter.said
                ? [{ is: 'words', text: matter.said, size: 6.4 } as const]
                : []),
            {
              is: 'columns',
              gap: 8,
              at: 'between',
              across: 'end',
              parts: [
                {
                  is: 'rows',
                  gap: 4,
                  parts: [
                    { is: 'words', text: matter.name, size: 9, strong: true },
                    { is: 'facts', facts: matter.facts, size: 4.8, beside: true },
                  ],
                },
                { is: 'made' },
              ],
            },
          ],
        },
        { is: 'tabs', many: 9, tall: 64 },
      ],
    }),
  },
  {
    way: 'up the side',
    suits: ({ name }) => (name.length <= 14 ? 66 : name.length <= 24 ? 50 : 30),
    tones: ['second', 'ground', 'accent', 'white'],
    lay: ({ matter }) => ({
      pad: PAD,
      gap: 0,
      parts: [
        {
          is: 'columns',
          grow: 1,
          gap: 12,
          across: 'stretch',
          parts: [
            { is: 'poster', text: matter.name, turned: true, grow: 1, as: 'name' },
            {
              is: 'rows',
              share: 40,
              at: 'between',
              parts: [
                { is: 'words', text: matter.line, size: beside(matter, 10) },
                {
                  is: 'rows',
                  gap: 7,
                  parts: [
                    { is: 'facts', facts: matter.facts, size: 4.8 },
                    { is: 'code', wide: 50 },
                    { is: 'address', size: 4.8 },
                    { is: 'made' },
                  ],
                },
              ],
            },
          ],
        },
      ],
    }),
  },
  {
    way: 'in halves',
    suits: () => 46,
    tones: ['white', 'paper'],
    lay: ({ matter, round }) => ({
      pad: 0,
      gap: 0,
      parts: [
        {
          is: 'rows',
          tone: HALVES[round % HALVES.length] as Tone,
          pad: PAD,
          grow: 1,
          at: 'end',
          parts: [{ is: 'large', text: matter.name, most: 3, tall: 118, as: 'name' }],
        },
        {
          is: 'columns',
          pad: PAD,
          gap: 10,
          grow: 1,
          across: 'stretch',
          parts: [
            {
              is: 'rows',
              grow: 1,
              at: 'between',
              parts: [
                { is: 'words', text: matter.line, size: beside(matter, 9) },
                {
                  is: 'rows',
                  gap: 5,
                  parts: [{ is: 'facts', facts: matter.facts, size: 4.8 }, { is: 'made' }],
                },
              ],
            },
            {
              is: 'rows',
              gap: 3,
              at: 'end',
              parts: [
                { is: 'code', wide: 78 },
                { is: 'address', size: 4.8 },
              ],
            },
          ],
        },
      ],
    }),
  },
  {
    way: 'at the door',
    suits: ({ kind }) => (kind === 'person' ? 40 : 56),
    tones: ['accent', 'ground', 'second', 'white'],
    lay: ({ matter }) => ({
      pad: PAD,
      gap: 8,
      parts: [
        { is: 'large', text: matter.name, most: 2, grow: 1, as: 'name' },
        { is: 'words', text: matter.line, size: 7 },
        { is: 'code', wide: 140 },
        { is: 'address', size: 7, scan: true },
        {
          is: 'columns',
          at: 'between',
          across: 'end',
          parts: [
            { is: 'facts', facts: matter.facts, size: 4, beside: true, grow: 1 },
            { is: 'made' },
          ],
        },
      ],
    }),
  },
];

/** The same sheet on white paper only. */
function sparing(sheet: Sheet): Sheet {
  const white = (part: Part): Part => {
    if (part.is !== 'rows' && part.is !== 'columns') return part;
    const { tone: _, ...plain } = part;
    return { ...plain, parts: part.parts.map(white) };
  };
  return { ...sheet, tone: 'white', parts: sheet.parts.map(white) };
}

/** The ways that can be made from this page, the one that suits it best first. There are always five or more. */
export const flyerWays = (matter: Matter): string[] =>
  WAYS.map((one) => ({ one, suits: one.suits(matter) }))
    .filter(({ suits }) => suits > 0)
    .toSorted((a, b) => b.suits - a.suits)
    .map(({ one }) => one.way);

/**
 * The `n`th flyer of a page; "Another one" asks for the next. After the last way it begins again with other colours and other
 * photographs. With `spare` everything stands on white paper, for a printer that is short of ink or has only black.
 */
export function flyer(matter: Matter, n = 0, { spare = false } = {}): Sheet {
  const ways = flyerWays(matter);
  const round = Math.floor(n / ways.length);
  const at = n % ways.length;
  let before: Tone | undefined;
  let made: Sheet | undefined;
  for (const name of ways.slice(0, at + 1)) {
    const one = WAYS.find(({ way }) => way === name) as Way;
    const can = one.tones.filter(
      (found) => found === 'white' || !one.inBlack?.(matter) || !matter.dark[found],
    );
    const turned = can.map((_, step) => can[(step + round) % can.length] as Tone);
    const tone = turned.find((found) => found !== before) ?? (turned[0] as Tone);
    before = tone;
    if (name !== ways[at]) continue;
    const good = large(matter.shots);
    const from = good.length > 0 ? good : matter.shots;
    made = {
      way: name,
      tone,
      edge: EDGE,
      ...one.lay({ matter, round, shot: (step = 0) => from[(round + step) % from.length] }),
    };
  }
  return spare ? sparing(made as Sheet) : (made as Sheet);
}
