import type { LetterSet, SetName } from './sets.ts';

/** Outlines are data and no code: fetched as such, a browser reads them faster and a page's code stays small. */
const FILES: Record<SetName, string> = {
  street: new URL('./sets/street.json', import.meta.url).href,
  emblem: new URL('./sets/emblem.json', import.meta.url).href,
  bubble: new URL('./sets/bubble.json', import.meta.url).href,
  fat: new URL('./sets/fat.json', import.meta.url).href,
  toy: new URL('./sets/toy.json', import.meta.url).href,
  pixel: new URL('./sets/pixel.json', import.meta.url).href,
  poster: new URL('./sets/poster.json', import.meta.url).href,
  black: new URL('./sets/black.json', import.meta.url).href,
  stencil: new URL('./sets/stencil.json', import.meta.url).href,
  brush: new URL('./sets/brush.json', import.meta.url).href,
  grand: new URL('./sets/grand.json', import.meta.url).href,
  script: new URL('./sets/script.json', import.meta.url).href,
};

/** In a browser a set is its own small file, asked for when a title is made of it. */
export const fetchSet = (name: SetName): PromiseLike<LetterSet | null> =>
  fetch(FILES[name]).then(
    (file) => (file.ok ? (file.json() as Promise<LetterSet>) : null),
    () => null,
  );
