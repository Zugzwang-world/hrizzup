import { newId } from '@hrizzup/page';
import type { Draft } from '@/lib/studio/draft.ts';
import { ask, type Read } from '../calls.ts';
import { zoneHere } from '../hours.ts';

/** Lines of an answer that couldn't be used, by page: the bar on the page says how many. */
const notes = new Map<string, readonly string[]>();
const fns = new Set<() => void>();
const none: readonly string[] = [];

export const leftOver = {
  of: (id: string) => notes.get(id) ?? none,
  set(id: string, lines: readonly string[]) {
    if (lines.length) notes.set(id, lines);
    else notes.delete(id);
    for (const fn of fns) fn();
  },
  listen(fn: () => void) {
    fns.add(fn);
    return () => {
      fns.delete(fn);
    };
  },
};

/** An answer that came back by hand or from this browser goes onto the page as one turn: one Undo takes it all back. */
export async function bringBack(
  draft: Draft,
  text: string,
  name: string,
): Promise<({ ok: true; refs: string[] } & Read) | { ok: false; why: string }> {
  const answer = await ask('ai.paste', { id: draft.id, text, zone: zoneHere() });
  if (!answer.ok) return { ok: false, why: answer.why };
  const { steps, left, words } = answer;
  const of = newId('turn');
  const refs = steps
    .map((step) => draft.do(step.ops, step.says, { of, by: { who: 'ai', name } }))
    .filter((ref) => ref !== null);
  leftOver.set(draft.id, left);
  return { ok: true, refs, steps, left, ...(words ? { words } : {}) };
}
