import type { Json, Op, Page } from './page.ts';

const plain = (part: string) => part.replaceAll('~1', '/').replaceAll('~0', '~');
export const part = (name: string) => name.replaceAll('~', '~0').replaceAll('/', '~1');

/** One place in a page: in a list of things with ids the name is the id. */
function inside(here: unknown, name: string): unknown {
  if (Array.isArray(here)) {
    const byId = here.find((one) => (one as { id?: string } | null)?.id === name);
    return byId ?? (/^\d+$/.test(name) ? here[Number(name)] : undefined);
  }
  return here && typeof here === 'object' && Object.hasOwn(here, name)
    ? (here as Record<string, unknown>)[name]
    : undefined;
}

export function at(page: unknown, path: string): unknown {
  let here: unknown = page;
  for (const name of path.split('/').map(plain)) here = inside(here, name);
  return here;
}

/**
 * The page with these steps done, for working things out one move after the other. Whatever is gone is left out quietly, as
 * the builder does it. `@hrizzup/page` keeps the real one, with the way back.
 */
export function applied(page: Page, ops: readonly Op[]): Page {
  const next = structuredClone(page) as Page;
  carryOut(next, ops);
  return next;
}

/** The same, on a working copy that is already one's own. */
export function carryOut(next: Page, ops: readonly Op[]): void {
  for (const op of ops) {
    if (op.do === 'set' || op.do === 'cut') {
      const names = op.at.split('/').map(plain);
      const last = names.pop() as string;
      let here: unknown = next;
      for (const [i, name] of names.entries()) {
        let there = inside(here, name);
        if (there === undefined && op.do === 'set' && here && !Array.isArray(here)) {
          there = {};
          (here as Record<string, unknown>)[name] = there;
        }
        here = there;
        if (here === undefined || here === null || typeof here !== 'object') {
          here = undefined;
          break;
        }
        if (i > 12) break;
      }
      if (!here) continue;
      if (Array.isArray(here)) {
        const n = here.findIndex(
          (one, i) => (one as { id?: string })?.id === last || String(i) === last,
        );
        if (n < 0) continue;
        if (op.do === 'set') here[n] = structuredClone(op.to);
        else here.splice(n, 1);
      } else if (op.do === 'set') (here as Record<string, unknown>)[last] = structuredClone(op.to);
      else delete (here as Record<string, unknown>)[last];
      continue;
    }
    let list = at(next, op.in) as { id: string }[] | undefined;
    if (!list && op.do === 'add') {
      // an empty list of facts isn't kept: the first link makes it
      const up = op.in.split('/');
      const name = up.pop() as string;
      const parent = (up.length ? at(next, up.join('/')) : next) as Record<string, unknown>;
      if (!parent || Array.isArray(parent)) continue;
      list = [];
      parent[name] = list;
    }
    if (!Array.isArray(list)) continue;
    const put = (one: { id: string }, after: string | null | undefined) => {
      const n =
        after === null
          ? 0
          : after === undefined
            ? list.length
            : list.findIndex((o) => o.id === after) + 1;
      list.splice(after && n === 0 ? list.length : n, 0, one);
    };
    if (op.do === 'add') {
      if (!list.some((one) => one.id === op.one.id))
        put(structuredClone(op.one) as { id: string }, op.after);
      continue;
    }
    const n = list.findIndex((one) => one.id === op.id);
    if (n < 0) continue;
    const [one] = list.splice(n, 1) as [{ id: string }];
    if (op.do === 'move') put(one, op.after);
  }
}

export const isPlainObject = (value: unknown): value is Record<string, Json> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
