import { type Matter, type Shot, shorten } from './matter.ts';
import type { Part, Sheet, Tone, What } from './sheet.ts';

/** The picture that stands for a page where its link is posted: 1200 by 630, or a square. */
export function share(matter: Matter, what: Extract<What, 'share' | 'square'>, n = 0): Sheet {
  const wide = what === 'share';
  const shots = matter.shots.filter(({ cut }) => !cut);
  const cut = matter.shots.find((shot) => shot.cut);
  const ways = [
    ...(shots.length > 0 ? ['photograph'] : []),
    ...(matter.drawings.length > 0 || cut ? ['drawing'] : []),
    'poster',
    ...(matter.said ? ['said'] : []),
  ];
  const way = ways[n % ways.length] as string;
  const round = Math.floor(n / ways.length);
  // Another round, other colours. What is drawn in black keeps to the light ones.
  const pick = (tones: readonly Tone[], light = false): Tone => {
    const can = light ? tones.filter((one) => one === 'white' || !matter.dark[one]) : tones;
    return can[round % Math.max(can.length, 1)] ?? 'white';
  };
  const under: Part[] = [
    { is: 'words', text: shorten(matter.line, 110), size: 5.6 },
    { is: 'address', size: 4.6 },
  ];
  const words = (most: number): Part => ({
    is: 'rows',
    pad: 9,
    gap: 4,
    grow: 1,
    parts: [{ is: 'large', text: matter.name, most, grow: 1, as: 'name' }, ...under],
  });
  const beside = (one: Part): Sheet['parts'] =>
    wide
      ? [{ is: 'columns', grow: 1, across: 'stretch', parts: [words(4), { ...one, share: 46 }] }]
      : [{ ...one, grow: 1.4 }, words(2)];
  if (way === 'photograph') {
    const shot = shots[round % shots.length] as Shot;
    return {
      way,
      tone: pick(['ground', 'paper', 'ink']),
      edge: 0,
      pad: 0,
      gap: 0,
      parts: beside({ is: 'picture', shot }),
    };
  }
  if (way === 'drawing') {
    const drawing = matter.drawings[round % Math.max(matter.drawings.length, 1)];
    const drawn: Part = drawing
      ? { is: 'drawing', drawing, grow: 1 }
      : { is: 'picture', shot: cut as Shot, whole: true, grow: 1 };
    return {
      way,
      tone: pick(['second', 'ground', 'accent'], !drawing),
      edge: 0,
      pad: 0,
      gap: 0,
      parts: beside({ is: 'rows', pad: 9, parts: [drawn] }),
    };
  }
  if (way === 'said') {
    return {
      way,
      tone: pick(['ink', 'accent', 'paper']),
      edge: 0,
      pad: 9,
      gap: 6,
      parts: [
        { is: 'large', text: matter.said, most: 8, grow: 1 },
        {
          is: 'columns',
          at: 'between',
          across: 'end',
          gap: 6,
          parts: [
            { is: 'words', text: matter.name, size: 5.6, strong: true, as: 'name' },
            { is: 'address', size: 4.6 },
          ],
        },
      ],
    };
  }
  return {
    way,
    tone: pick(['ground', 'accent', 'second']),
    edge: 0,
    pad: 9,
    gap: 5,
    parts: [{ is: 'poster', text: matter.name, grow: 1, as: 'name' }, ...under],
  };
}
