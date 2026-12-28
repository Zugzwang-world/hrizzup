import { contrast, differ, hex, type Lch, lch, readable } from './colour.ts';
import type { Five, Move, Op, Page } from './page.ts';

export type PaintAs = {
  /** Which side the page stands on. Left out, the first colour decides: it is the one the picture has most of. */
  readonly side?: 'light' | 'dark';
};

const turned = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);
/** How much a colour calls: strong ones in the middle of the light call most. */
const calls = (one: Lch) => one.c * (1 - Math.abs(one.l - 0.64) * 0.9);

/**
 * Which colour becomes what, worked out by how light and how strong they are: ground, paper, ink, accent, second accent.
 * Words always reach 4.5 to 1 on ground and paper, and only lightness is moved for it, never which colour it is. A dull
 * picture stays dull, and its strongest breath of colour becomes the one accent.
 */
export function roles(given: readonly string[], as: PaintAs = {}): Five {
  const seen = given.length ? given : ['#efe9dc', '#23201c'];
  const all = seen.map((colour, at) => ({ colour, at, ...lch(colour) }));
  const first = all[0] as (typeof all)[number];

  const side = as.side ?? (first.l < 0.5 ? 'dark' : 'light');
  const strong = [...all].sort((a, b) => calls(b) - calls(a));

  // a wall that is yellow stays yellow: the colour a picture has most of may be the ground as it is
  const bold = first.c > 0.085 && (side === 'light' ? first.l > 0.74 : first.l < 0.42);
  const base = bold
    ? first
    : [...all].sort((a, b) => (side === 'light' ? b.l - a.l : a.l - b.l) || a.at - b.at)[0];
  const from = base ?? first;
  const ground =
    side === 'light'
      ? hex({
          l: Math.min(0.965, Math.max(bold ? 0.74 : 0.86, from.l)),
          c: bold ? from.c : Math.min(from.c, 0.05),
          h: from.h,
        })
      : hex({
          l: Math.min(bold ? 0.4 : 0.27, Math.max(0.14, from.l)),
          c: bold ? from.c : Math.min(from.c, 0.045),
          h: from.h,
        });
  const g = lch(ground);
  // the paper lies on the ground and is told from it
  const paper =
    side === 'light'
      ? hex(
          g.l > 0.945
            ? { l: g.l - 0.045, c: g.c, h: g.h }
            : {
                l: Math.min(0.985, g.l + (bold ? 0.16 : 0.055)),
                c: Math.min(g.c * 0.45, 0.03),
                h: g.h,
              },
        )
      : hex({ l: g.l + (bold ? 0.09 : 0.065), c: g.c * 0.85, h: g.h });

  const far = [...all].sort((a, b) => (side === 'light' ? a.l - b.l : b.l - a.l))[0] ?? first;
  const ink = readable(
    side === 'light'
      ? hex({ l: Math.min(far.l, 0.3), c: Math.min(far.c, 0.07), h: far.h })
      : hex({ l: Math.max(far.l, 0.92), c: Math.min(far.c, 0.045), h: far.h }),
    [ground, paper],
    7,
  );

  const loud = strong.find((one) => differ(one.colour, ground) > 0.14) ?? strong[0] ?? first;
  const lifted: Lch =
    loud.c >= 0.06
      ? loud
      : // nothing in it has any strength: the strongest breath of colour there is gets enough of it to be the one accent
        { l: side === 'light' ? 0.58 : 0.72, c: 0.125, h: loud.c < 0.004 ? 42 : loud.h };
  const accent = seenOn(hex(lifted), ground, side);
  const a = lch(accent);

  const other = strong.find(
    (one) =>
      one.c > 0.045 &&
      differ(one.colour, accent) > 0.13 &&
      differ(one.colour, ground) > 0.13 &&
      (turned(one.h, a.h) > 24 || Math.abs(one.l - a.l) > 0.18),
  );
  const second = seenOn(
    other
      ? hex(other)
      : // the same family, a step away: never a colour the picture hasn't got
        hex({
          l: a.l > 0.6 ? a.l - 0.2 : a.l + 0.2,
          c: a.c * 0.7,
          h: a.h + (a.h > 60 && a.h < 200 ? 22 : -22),
        }),
    ground,
    side,
  );
  return [ground, paper, ink, accent, second];
}

/** An accent is a shape, not words: enough that it stands off its ground. */
function seenOn(colour: string, ground: string, side: 'light' | 'dark'): string {
  if (contrast(colour, ground) >= 1.7) return colour;
  const from = lch(colour);
  for (let step = 0.01; step < 0.8; step += 0.01) {
    const one = hex({ ...from, l: from.l + (side === 'light' ? -step : step) });
    if (contrast(one, ground) >= 1.7) return one;
  }
  return colour;
}

/**
 * Paints the whole page out of five colours: a photograph's, somebody else's page's, or picked ones. A title that had a
 * colour of its own takes the page's again, or it would stand there in yesterday's.
 */
export function paint(
  page: Pick<Page, 'look'>,
  five: readonly string[],
  as?: PaintAs & { says?: string },
): Move {
  const ops: Op[] = [{ do: 'set', at: 'look/colours', to: [...roles(five, as)] }];
  if (page.look.letters.ink) ops.push({ do: 'cut', at: 'look/letters/ink' });
  if (page.look.letters.shade) ops.push({ do: 'cut', at: 'look/letters/shade' });
  return { ops, says: as?.says ?? 'Painted the page in new colours' };
}

/** The same five, the other way round: what was light is dark. */
export function turnRound(five: Five): Five {
  const [ground, , ink, accent, second] = five;
  return roles([ink, ground, accent, second], { side: lch(ground).l > 0.5 ? 'dark' : 'light' });
}
