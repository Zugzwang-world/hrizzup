import { contrast, type Hex, READABLE } from '@hrizzup/core';
import type { Look } from '@hrizzup/page';

/**
 * The page's five colours as the sheet uses them. Whatever stands on whatever, words reach 4.5 to 1: a colour that doesn't is moved
 * lighter or darker until it does, never to another hue. So a page stays readable whoever chose its colours.
 */

const HEX = /^#[0-9a-fA-F]{6}$/;
const hex = (value: string, or: Hex): Hex => (HEX.test(value) ? (value as Hex) : or);

function mix(a: Hex, b: Hex, share: number): Hex {
  const parts = (value: Hex) => [1, 3, 5].map((at) => Number.parseInt(value.slice(at, at + 2), 16));
  const [x, y] = [parts(a), parts(b)];
  return `#${x
    .map((v, at) =>
      Math.round(v + ((y[at] ?? 0) - v) * share)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
}

/** The nearest shade of `text` that can be read on `on`. */
export function readableOn(text: Hex, on: Hex, least = READABLE): Hex {
  if (contrast(text, on) >= least) return text;
  const towards: Hex = contrast('#ffffff', on) >= contrast('#000000', on) ? '#ffffff' : '#000000';
  for (let share = 0.05; share < 1; share += 0.05) {
    const tried = mix(text, towards, share);
    if (contrast(tried, on) >= least) return tried;
  }
  return towards;
}

/** Which of the five stands behind something: a band with a ground of its own names one of them. */
export type Behind = 'ground' | 'paper' | 'ink' | 'accent' | 'second';
const PLACES: readonly Behind[] = ['ground', 'paper', 'ink', 'accent', 'second'];

export const isBehind = (name: string | undefined): name is Behind =>
  PLACES.includes(name as Behind);

/** The colour variables for everything that stands on one of the page's five colours. */
export function coloursOn(
  colours: Look['colours'],
  behind: Behind = 'ground',
): Record<`--${string}`, string> {
  const [ground, paper, ink, accent, second] = [
    hex(colours[0], '#ffffff'),
    hex(colours[1], '#ffffff'),
    hex(colours[2], '#111111'),
    hex(colours[3], '#111111'),
    hex(colours[4], '#111111'),
  ];
  const all = { ground, paper, ink, accent, second };
  const on = all[behind];
  // Words are the page's ink, or its ground when they stand on something as dark as the ink.
  const first = contrast(ink, on) >= contrast(ground, on) ? ink : ground;
  const words = readableOn(first, on);
  // On its own colour an accent would vanish: there the words' colour takes its place.
  const mark = contrast(accent, on) >= 1.6 ? accent : contrast(second, on) >= 1.6 ? second : words;
  const card = on === paper ? ground : paper;
  const cardWords = readableOn(contrast(ink, card) >= contrast(ground, card) ? ink : ground, card);
  return {
    '--on': on,
    '--words': words,
    '--soft': readableOn(mix(words, on, 0.32), on),
    '--hair': mix(words, on, 0.8),
    '--mark': mark,
    '--mark-words': readableOn(contrast(ground, mark) >= contrast(ink, mark) ? ground : ink, mark),
    '--link': readableOn(mark, on),
    '--card': card,
    '--card-words': cardWords,
    '--card-soft': readableOn(mix(cardWords, card, 0.32), card),
    '--card-link': readableOn(contrast(accent, card) >= 1.6 ? accent : cardWords, card),
  };
}
