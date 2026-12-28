import type { Standing, Start } from './open.ts';

/**
 * A page whose draft isn't open yet, which takes a blink: it can be looked at and not changed. So the whole studio, its bars
 * included, stands in the server's own answer, and nothing on the screen is drawn a second time once the draft is there.
 */
export function still(id: string, { page, files, steps, rev }: Start): Standing {
  const nothing = () => {};
  return {
    ...{ id, page, files, steps: steps.map((step) => ({ ...step, isSent: true })), rev },
    live: { screens: 1, saved: 'yes' },
    ...{ canUndo: false, canRedo: false, isClosed: false },
    ready: Promise.resolve(),
    do: () => null,
    sync: async () => {},
    on: () => nothing,
    ...{ undo: nothing, redo: nothing, hold: nothing, release: nothing, know: nothing },
    ...{ before: nothing, say: nothing, close: nothing },
  };
}
