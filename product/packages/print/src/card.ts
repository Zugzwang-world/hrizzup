import { type Matter, type Shot, shorten } from './matter.ts';
import type { Part, Sheet, Tone } from './sheet.ts';

/** A business card, 85 by 55 millimetres: a front that says who it is, a back with the code. */
export type Card = { front: Sheet; back: Sheet };

const PAD = 6;
/** What fits on a card beside a name and an address, in letters. */
const LINE = 90;

type Way = {
  way: string;
  can: (matter: Matter) => boolean;
  /** The colours of its front and its back; another round takes the next pair. */
  tones: readonly [front: Tone, back: Tone][];
  lay: (matter: Matter, round: number) => Pick<Sheet, 'pad' | 'gap' | 'parts'>;
};

const reach = ({ facts }: Matter): Part => ({
  is: 'facts',
  facts: facts
    .filter(({ what }) => what !== 'hours')
    .map((fact) => ({ ...fact, lines: fact.lines.slice(0, 2) })),
  size: 2.6,
});

const words = (matter: Matter, most: number): Part => ({
  is: 'rows',
  pad: PAD,
  gap: 2.2,
  grow: 1,
  parts: [
    { is: 'large', text: matter.name, most, grow: 1, as: 'name' },
    { is: 'words', text: shorten(matter.line, LINE), size: 2.9 },
    reach(matter),
  ],
});

const WAYS: readonly Way[] = [
  {
    way: 'name',
    can: () => true,
    tones: [
      ['white', 'accent'],
      ['paper', 'ink'],
      ['white', 'second'],
    ],
    lay: (matter) => ({ pad: 0, gap: 0, parts: [words(matter, 2)] }),
  },
  {
    way: 'drawing',
    can: ({ drawings }) => drawings.length > 0,
    tones: [
      ['second', 'second'],
      ['ground', 'ground'],
      ['white', 'white'],
    ],
    lay: (matter, round) => ({
      pad: 0,
      gap: 0,
      parts: [
        {
          is: 'columns',
          grow: 1,
          across: 'stretch',
          parts: [
            words(matter, 3),
            {
              is: 'rows',
              share: 40,
              pad: 5,
              parts: [
                {
                  is: 'drawing',
                  drawing: matter.drawings[round % matter.drawings.length] as never,
                  grow: 1,
                },
              ],
            },
          ],
        },
      ],
    }),
  },
  {
    way: 'photograph',
    can: ({ shots }) => shots.some(({ cut }) => !cut),
    tones: [
      ['paper', 'paper'],
      ['ground', 'ground'],
      ['ink', 'ink'],
    ],
    lay: (matter, round) => {
      const shots = matter.shots.filter(({ cut }) => !cut);
      return {
        pad: 0,
        gap: 0,
        parts: [
          {
            is: 'columns',
            grow: 1,
            across: 'stretch',
            parts: [
              { is: 'picture', shot: shots[round % shots.length] as Shot, share: 42 },
              words(matter, 3),
            ],
          },
        ],
      };
    },
  },
  {
    way: 'poster',
    can: ({ name }) => name.length <= 28,
    tones: [
      ['ground', 'ground'],
      ['accent', 'white'],
      ['second', 'white'],
    ],
    lay: (matter) => ({
      pad: PAD,
      gap: 4,
      parts: [
        { is: 'poster', text: matter.name, grow: 1, as: 'name' },
        { is: 'words', text: shorten(matter.line, LINE), size: 2.9 },
      ],
    }),
  },
  {
    way: 'quiet',
    can: () => true,
    tones: [
      ['ink', 'white'],
      ['paper', 'paper'],
      ['ground', 'white'],
    ],
    lay: (matter) => ({
      pad: PAD,
      gap: 1.2,
      parts: [
        { is: 'words', text: matter.name, size: 4.6, strong: true, as: 'name' },
        { is: 'words', text: shorten(matter.line, LINE), size: 2.9, soft: true },
        { is: 'rows', grow: 1, parts: [] },
        reach(matter),
      ],
    }),
  },
];

export const cardWays = (matter: Matter): string[] =>
  WAYS.filter(({ can }) => can(matter)).map(({ way }) => way);

/** The `n`th card. With `meet` its back opens "People I met" instead of the page: whoever scans it leaves a line. */
export function card(matter: Matter, n = 0, { spare = false, meet = false } = {}): Card {
  const ways = WAYS.filter(({ can }) => can(matter));
  const { way, tones, lay } = ways[n % ways.length] as Way;
  const round = Math.floor(n / ways.length);
  const [front, back] = tones[round % tones.length] as [Tone, Tone];
  const tone = (one: Tone): Tone => (spare ? 'white' : one);
  return {
    front: { way, tone: tone(front), edge: 0, ...lay(matter, round) },
    back: {
      way,
      tone: tone(back),
      edge: 0,
      pad: PAD,
      gap: 0,
      parts: [
        {
          is: 'columns',
          grow: 1,
          gap: 5,
          across: 'stretch',
          parts: [
            {
              is: 'rows',
              grow: 1,
              at: 'between',
              parts: [
                meet
                  ? { is: 'large', text: 'Scan this, and we’ve met.', most: 5, grow: 1 }
                  : { is: 'large', text: matter.name, most: 4, tall: 20, top: 4 },
                {
                  is: 'rows',
                  gap: 1,
                  parts: [...(meet ? [] : [{ is: 'address', size: 3 } as const]), { is: 'made' }],
                },
              ],
            },
            { is: 'code', wide: 40 },
          ],
        },
      ],
    },
  };
}
