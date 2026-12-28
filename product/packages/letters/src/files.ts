import black from './sets/black.json' with { type: 'json' };
import brush from './sets/brush.json' with { type: 'json' };
import bubble from './sets/bubble.json' with { type: 'json' };
import emblem from './sets/emblem.json' with { type: 'json' };
import fat from './sets/fat.json' with { type: 'json' };
import grand from './sets/grand.json' with { type: 'json' };
import pixel from './sets/pixel.json' with { type: 'json' };
import poster from './sets/poster.json' with { type: 'json' };
import script from './sets/script.json' with { type: 'json' };
import stencil from './sets/stencil.json' with { type: 'json' };
import street from './sets/street.json' with { type: 'json' };
import toy from './sets/toy.json' with { type: 'json' };
import type { LetterSet, SetName } from './sets.ts';

const FILES: Record<SetName, unknown> = {
  street,
  emblem,
  bubble,
  fat,
  toy,
  pixel,
  poster,
  black,
  stencil,
  brush,
  grand,
  script,
};

/** On the server every set is there from the start. `status` and `value` are how React's `use` sees that it needn't wait. */
export function fetchSet(name: SetName): PromiseLike<LetterSet | null> {
  const value = FILES[name] as LetterSet;
  return Object.assign(Promise.resolve(value), { status: 'fulfilled' as const, value });
}
