import type { Op, PageLike } from '../page.ts';

/**
 * The smallest thing that can carry steps out: the exam looks at pages after their ideas, and the tests
 * use it too. It follows the shared step format to the letter and throws at the first step that doesn't
 * fit the page. The builder has its own, which never throws.
 */
type Any = Record<string, unknown> | unknown[];

function into(at: Any, part: string): unknown {
  if (Array.isArray(at)) return at.find((one) => (one as { id?: string })?.id === part);
  return at[part];
}

export function apply(page: PageLike, ops: readonly Op[]): PageLike {
  const copy = structuredClone(page);
  for (const op of ops) {
    if (op.do === 'set' || op.do === 'cut') {
      const parts = op.at.split('/');
      const last = parts.pop() as string;
      let at: unknown = copy;
      for (const part of parts) {
        at = into(at as Any, part);
        if (at === undefined || at === null) throw new Error(`nothing at ${op.at}`);
      }
      if (Array.isArray(at)) throw new Error(`a list has no field: ${op.at}`);
      if (op.do === 'cut') delete (at as Record<string, unknown>)[last];
      else (at as Record<string, unknown>)[last] = op.to;
      continue;
    }
    const list = op.in.split('/').reduce<unknown>((at, part) => into(at as Any, part), copy);
    if (!Array.isArray(list)) throw new Error(`no list at ${op.in}`);
    const find = (id: string) => {
      const i = list.findIndex((one) => one.id === id);
      if (i < 0) throw new Error(`${id} isn't in ${op.in}`);
      return i;
    };
    if (op.do === 'add') {
      if (list.some((one) => one.id === op.one.id))
        throw new Error(`${op.one.id} is there already`);
      const at = op.after === undefined ? list.length : op.after === null ? 0 : find(op.after) + 1;
      list.splice(at, 0, structuredClone(op.one));
    } else if (op.do === 'drop') {
      list.splice(find(op.id), 1);
    } else {
      const [one] = list.splice(find(op.id), 1);
      list.splice(op.after === null ? 0 : find(op.after) + 1, 0, one);
    }
  }
  for (const thing of copy.things) {
    if (!copy.bands.some((band) => band.id === thing.band))
      throw new Error(`${thing.id} lies nowhere`);
  }
  return copy;
}
