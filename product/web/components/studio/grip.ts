import type { Lifted } from './hand.ts';
import type * as Lifting from './lifting.ts';
import { patient } from './patient.ts';
import type * as Writing from './writing.ts';

type Grip = typeof Lifting & typeof Writing;

/**
 * What a hand does with a thing it has touched: lifting, carrying, turning, writing. It is fetched with the first touch and there
 * before it is needed: the first tap only chooses, and a finger rests for a third of a second before anything is lifted.
 */
let there: Grip | undefined;

export const grip = (): Grip | undefined => there;

export async function fetchGrip(): Promise<void> {
  if (there) return;
  const [lifting, writing] = await patient(() =>
    Promise.all([import('./lifting.ts'), import('./writing.ts')]),
  );
  there = { ...lifting, ...writing };
}

/** Does it at once, so a phone opens its keyboard; or as soon as it is there, when the very first touch asks for it. */
export function withGrip(does: (grip: Grip) => void): void {
  if (there) does(there);
  else
    void fetchGrip().then(
      () => there && does(there),
      () => {},
    );
}

/** Lifts now, or as soon as it is there: a hand that is quicker than the first fetch goes on holding what it took. */
export function liftWithGrip(lift: (grip: Grip) => Lifted | null): Lifted | null {
  if (there) return lift(there);
  let held: Lifted | null = null;
  let last: Parameters<Lifted['move']> | undefined;
  let isOver = false;
  withGrip((one) => {
    if (isOver) return;
    held = lift(one);
    if (last) held?.move(...last);
  });
  const end = (how: 'drop' | 'cancel') => () => {
    isOver = true;
    held?.[how]();
  };
  return {
    move: (...at) => {
      last = at;
      held?.move(...at);
    },
    drop: end('drop'),
    cancel: end('cancel'),
  };
}
