import type { Json } from '../contract/types.ts';

/**
 * What a behaviour is (design, section 12): the kit's `script.js` adapted to run for one element root and undo
 * itself. It is the one file a behaviour may import, and only as a type.
 */
export type MountContext = {
  /** The element copy's instance, unique on the page: the only thing IDs and storage keys are made from. */
  readonly instance: string;
  /** Plain JSON: the resolved values of the slots the record's `behaviour.config` names. */
  readonly config: { readonly [slot: string]: Json };
};

/**
 * Runs the behaviour on one element's root, and returns the function that undoes everything it did: aborts
 * its listeners, clears its timers and observers, removes every node it added and puts back every attribute,
 * property and text it changed, so the root is exactly the server's markup again.
 */
export type Mount = (root: HTMLElement, context: MountContext) => () => void;
