import { cut } from './json.ts';
import { LIMITS } from './limits.ts';
import type { Op, Step } from './types.ts';

/** A step as far as taking back needs it. */
export type Taken = Pick<Step, 'n' | 'by' | 'back' | 'of' | 'undoes' | 'says'>;

/**
 * Which steps stand. A step that takes back another carries its number in `undoes`; taking that one back brings the first one in
 * again, and so on. `turn` is 0 for a change of its own, 1 for one that takes back, 2 for one that brings back.
 */
export function standing<S extends Taken>(steps: readonly S[]): { step: S; turn: number }[] {
  const turns = new Map<number, number>();
  for (const step of steps) {
    turns.set(step.n, step.undoes === undefined ? 0 : (turns.get(step.undoes) ?? 0) + 1);
  }
  const off = new Set<number>();
  const out: { step: S; turn: number }[] = [];
  for (const step of steps.toReversed()) {
    if (off.has(step.n)) continue;
    if (step.undoes !== undefined) off.add(step.undoes);
    out.push({ step, turn: turns.get(step.n) ?? 0 });
  }
  return out.reverse();
}

/** Every standing step of one gesture, one card or one turn of an AI, newest first. */
function gestureOf<S extends Taken>(
  stand: { step: S; turn: number }[],
  last: { step: S; turn: number },
): S[] {
  const { of } = last.step;
  if (of === undefined) return [last.step];
  return stand
    .filter((one) => one.step.of === of && one.turn % 2 === last.turn % 2)
    .map((one) => one.step)
    .reverse();
}

/** What a press on undo takes back: the last gesture that still stands, whoever made it. Newest step first. */
export function lastGesture<S extends Taken>(steps: readonly S[]): S[] {
  const stand = standing(steps);
  const last = stand.findLast((one) => one.turn % 2 === 0);
  return last ? gestureOf(stand, last) : [];
}

/** What a press on redo brings back: the last undo, unless somebody has changed something since, or took an idea of ours. Newest first. */
export function lastUndo<S extends Taken>(steps: readonly S[]): S[] {
  const stand = standing(steps);
  const last = stand.findLast((one) => one.turn % 2 === 1);
  if (!last) return [];
  const since = stand.some(
    ({ step: { n, by }, turn }) =>
      n > last.step.n &&
      turn === 0 &&
      (by.who === 'hand' || (by.who === 'code' && by.name === 'idea')),
  );
  return since ? [] : gestureOf(stand, last);
}

/** The standing steps somebody asked to take back: one number, one `of`, or everything an AI did. Newest first. */
export function chosen<S extends Taken>(
  steps: readonly S[],
  which: { n: number } | { of: string } | { ai: true },
): S[] {
  return standing(steps)
    .filter(({ step, turn }) =>
      'n' in which
        ? step.n === which.n
        : 'of' in which
          ? step.of === which.of
          : step.by.who === 'ai' && turn % 2 === 0,
    )
    .map((one) => one.step)
    .reverse();
}

/** The new step that takes one back: its ops, what it undoes, and its line in the history. */
export function takeBack(step: Taken): { ops: Op[]; undoes: number; says: string } {
  const isBack = step.undoes !== undefined && step.says.startsWith(UNDID);
  const says = isBack
    ? `${REDID}${step.says.slice(UNDID.length)}`
    : `${UNDID}${step.says.replace(REDID, '')}`;
  return { ops: step.back, undoes: step.n, says: cut(says, LIMITS.says) };
}
const UNDID = 'Took back: ';
const REDID = 'Brought back: ';
