import type { LetterSet, SetName } from './sets.ts';

const FILES: Record<SetName, () => Promise<{ default: unknown }>> = {
  street: () => import('./sets/street.json', { with: { type: 'json' } }),
  emblem: () => import('./sets/emblem.json', { with: { type: 'json' } }),
  bubble: () => import('./sets/bubble.json', { with: { type: 'json' } }),
  fat: () => import('./sets/fat.json', { with: { type: 'json' } }),
  toy: () => import('./sets/toy.json', { with: { type: 'json' } }),
  pixel: () => import('./sets/pixel.json', { with: { type: 'json' } }),
  poster: () => import('./sets/poster.json', { with: { type: 'json' } }),
  black: () => import('./sets/black.json', { with: { type: 'json' } }),
  stencil: () => import('./sets/stencil.json', { with: { type: 'json' } }),
  brush: () => import('./sets/brush.json', { with: { type: 'json' } }),
  grand: () => import('./sets/grand.json', { with: { type: 'json' } }),
  script: () => import('./sets/script.json', { with: { type: 'json' } }),
};

/** In a browser a set is its own small file, asked for when a title is made of it. */
export const fetchSet = (name: SetName): PromiseLike<LetterSet | null> =>
  FILES[name]().then(
    (file) => file.default as LetterSet,
    () => null,
  );
