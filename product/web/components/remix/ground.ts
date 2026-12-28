import {
  between,
  type Dials,
  type Dressed,
  dress,
  type Ground,
  type GroundName,
  type Hour,
  hex,
  type Look,
  lch,
} from '@hrizzup/remix';
import type { CSSProperties } from 'react';
import { GROUND_ART } from './art.ts';
import { faceOf, handOf } from './type.ts';

const NAMED = ['ground', 'paper', 'ink', 'accent', 'second'] as const;

/** Which of the page's colours a ground has. A plain one may name another of the five. */
export function groundColour(ground: Ground | undefined, dressed: Dressed): string {
  const name = NAMED.find((one) => ground?.sort === 'plain' && ground.is === one);
  return dressed[name ?? 'ground'];
}

const scaleOf = ({ scale }: Ground) =>
  typeof scale === 'number' && scale > 0 ? Math.min(3, Math.max(0.3, scale)) : 1;

/** The same lightness as the ground, so words stay as readable at the top of a sky as at its foot. */
function sky(colour: string, dressed: Dressed): string {
  const { l, c } = lch(colour);
  const high = hex({
    l: l * 0.97,
    c: Math.max(c, 0.075),
    h: { day: 238, dusk: 285, night: 266 }[dressed.light],
  });
  const low = hex({
    l,
    c: Math.max(c, 0.06),
    h: { day: 200, dusk: 48, night: 280 }[dressed.light],
  });
  return `linear-gradient(${high}, ${between(colour, low, 0.55)} 62%, ${colour})`;
}

/**
 * What a page, a band or a paper lies on. `photo` is where the page's own picture is, for a ground that is a photograph;
 * its colour stands there until it has come, and stays there if it never does.
 */
export function groundStyle(
  ground: Ground | undefined,
  dressed: Dressed,
  photo?: string,
): CSSProperties {
  const colour = groundColour(ground, dressed);
  if (!ground || ground.sort === 'plain') return { backgroundColor: colour };
  if (ground.sort === 'photo') {
    return photo
      ? {
          backgroundColor: colour,
          backgroundImage: `url(${JSON.stringify(photo)})`,
          backgroundSize: ground.scale ? `${Math.round(scaleOf(ground) * 100)}% auto` : 'cover',
          backgroundPosition: 'center',
        }
      : { backgroundColor: colour };
  }
  if (ground.sort === 'sky')
    return { backgroundColor: colour, backgroundImage: sky(colour, dressed) };
  // Asked of the pictures, not of the words for them (`isGround`): every page that is shown carries this.
  const art = Object.hasOwn(GROUND_ART, ground.is ?? '')
    ? GROUND_ART[ground.is as GroundName]
    : undefined;
  if (!art) return { backgroundColor: colour };
  const { src, size } = art;
  return {
    backgroundColor: colour,
    backgroundImage: `url(${src})`,
    backgroundSize: `${Math.round(size * scaleOf(ground))}px auto`,
    backgroundBlendMode: 'hard-light',
  };
}

/** A look as CSS variables, for everything on the page that is drawn with CSS: `--page-ink`, `--page-accent-words` and so on. */
export function lookStyle(
  look: Look,
  as?: { tone?: Partial<Dials>; hour?: Hour },
): CSSProperties & Record<`--page-${string}`, string | number> {
  const now = dress(look, as);
  const face = faceOf(look.text);
  const hand = handOf(look.hand);
  return {
    '--page-ground': now.ground,
    '--page-paper': now.paper,
    '--page-ink': now.ink,
    '--page-soft': now.soft,
    '--page-line': now.line,
    '--page-accent': now.accent,
    '--page-second': now.second,
    '--page-accent-words': now.accentWords,
    '--page-second-words': now.secondWords,
    '--page-on-accent': now.onAccent,
    '--page-on-second': now.onSecond,
    '--page-text': face.family,
    '--page-text-size': face.size,
    '--page-text-lines': face.lines,
    '--page-weight': Math.min(face.heaviest, now.weight),
    '--page-hand': hand.family,
    '--page-hand-size': hand.size,
    '--page-hand-lines': hand.lines,
    '--page-jump': now.jump,
    '--page-wear': now.wear,
    '--page-lit': now.lit,
  };
}
