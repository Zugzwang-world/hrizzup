import { type Part, part } from './drawing.ts';
import { type LayAs, lay, writes } from './lay.ts';
import type { LetterSet } from './sets.ts';
import { type Art, type Inks, stageOf } from './stage.ts';
import { tint } from './tint.ts';
import { WAYS } from './ways.ts';

export { chance, nameOf } from './chance.ts';
export { type Part, toText } from './drawing.ts';
export { writes } from './lay.ts';
export { isSet, LETTER_SETS, type LetterSet, loadSet, SET_NAMES, type SetName } from './sets.ts';
export type { Art, Inks } from './stage.ts';

export type WayName = 'plain' | keyof typeof WAYS;

/** How a title can be made. `plain` is the page's ordinary type and never comes here. */
export const LETTER_WAYS: Readonly<Record<WayName, { label: string; like: string; loud: number }>> =
  {
    plain: { label: 'Plain type', like: 'the page’s own type, large', loud: 15 },
    print: { label: 'Printed', like: 'one ink from a press', loud: 40 },
    paint: { label: 'Painted', like: 'a sign painter with a steady hand', loud: 65 },
    chrome: { label: 'Chrome', like: 'the back of a car', loud: 80 },
    glitter: { label: 'Glitter', like: 'glue and glitter', loud: 95 },
    bulbs: { label: 'Light bulbs', like: 'the front of a fairground', loud: 90 },
    cut: { label: 'Cut out', like: 'letters cut from magazines', loud: 75 },
    sticker: { label: 'Sticker', like: 'a sticker on a school folder', loud: 80 },
    pixels: { label: 'Pixels', like: 'the title of a game', loud: 70 },
  };
export const WAY_NAMES = Object.keys(LETTER_WAYS) as WayName[];
export const isWay = (name: string): name is WayName => Object.hasOwn(LETTER_WAYS, name);

export type TitleAs = LayAs & {
  readonly way: string;
  readonly ink: string;
  readonly shade?: string;
  readonly second?: string;
  readonly lamp?: string;
  readonly ground?: string;
  readonly five?: readonly string[];
  readonly art?: Art;
  readonly seed?: number;
  readonly worn?: number;
  readonly lit?: number;
};

export type Drawing = {
  readonly svg: Part;
  /** Width by height, and how high one capital stands as a share of the width: enough to give it a size. */
  readonly ratio: number;
  readonly cap: number;
  readonly rows: number;
  readonly moves: boolean;
};

/**
 * A line of words as a drawing. The same words, set and colours give the same drawing everywhere. Null when this
 * lettering can't write the words: then they are set in the page's own type.
 */
export function letters(text: string, set: LetterSet, as: TitleAs): Drawing | null {
  const way = WAYS[as.way as keyof typeof WAYS];
  if (!way) return null;
  const own = way.set ?? set;
  if (!writes(own, text)) return null;
  const laid = lay(text, own, as);
  const inks: Inks = {
    ink: as.ink,
    shade: as.shade ?? tint(as.ink, -0.6),
    second: as.second ?? tint(as.ink, -0.3),
    lamp: as.lamp ?? '#ffcf6b',
    ground: as.ground ?? '#ffffff',
    five: as.five ?? [as.ink],
  };
  const stage = stageOf(
    {
      laid,
      inks,
      art: as.art ?? {},
      seed: as.seed ?? 1,
      worn: as.worn ?? 0,
      lit: as.lit ?? 1,
      pad: way.pad,
    },
    `${as.way}|${set.name}|${text}`,
  );
  const { defs = [], body, moves = false } = way.draw(stage);
  const wide = laid.wide + way.pad * 2;
  const high = laid.high + way.pad * 2;
  return {
    svg: part(
      'svg',
      {
        viewBox: `${-way.pad} ${-way.pad} ${Math.ceil(wide)} ${Math.ceil(high)}`,
        'aria-hidden': 'true',
        focusable: 'false',
      },
      part('defs', {}, part('path', { id: stage.id, d: laid.path }), ...defs),
      ...body,
    ),
    ratio: wide / high,
    cap: laid.cap / wide,
    rows: laid.rows.length,
    moves,
  };
}
