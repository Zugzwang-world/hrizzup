import { pathOf } from '@hrizzup/page';
import { isPlainObject } from './apply.ts';
import type { Json, Obj, Op, Page } from './page.ts';

/**
 * The shortest honest way from one page to another, as steps. Everything here works on a copy of the page however it likes and
 * asks this at the end, so what stands in the history is only what really became different: nothing that was made and taken
 * away again on the way, and never a whole page where one word changed.
 */
export function between(was: Page, is: Page): Op[] {
  const ops: Op[] = [];
  const drops: Op[] = [];
  walk(was as unknown as Json, is as unknown as Json, '', ops, drops);
  return [...ops, ...drops.reverse()];
}

const same = (a: unknown, b: unknown): boolean => {
  if (a === b) return true;
  if (typeof a !== typeof b || a === null || b === null || typeof a !== 'object') return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const [x, y] = [a as Obj, b as Obj];
  const names = Object.keys(x).filter((name) => x[name] !== undefined);
  return (
    names.length === Object.keys(y).filter((name) => y[name] !== undefined).length &&
    names.every((name) => same(x[name], y[name]))
  );
};

type Named = { readonly id: string } & Obj;
/** A list whose entries all have a name of their own, each once. Only those can be changed entry by entry. */
const byId = (list: unknown): list is readonly Named[] =>
  Array.isArray(list) &&
  new Set(
    list.map((one) => (isPlainObject(one) && typeof one.id === 'string' ? one.id : undefined)),
  ).size === list.length &&
  list.every((one) => isPlainObject(one) && typeof one.id === 'string');

/** These always are lists of named things, also while they are empty. */
const LISTS = new Set(['bands', 'things', 'rooms', 'lists']);

/** What something stands in comes before it: a further page, then its bands, then what stands in them. */
const inTurn = (names: ReadonlySet<string>): string[] => {
  const first = ['rooms', 'lists', 'bands', 'things'].filter((name) => names.has(name));
  return [...first, ...[...names].filter((name) => !first.includes(name))];
};

function walk(was: Json, is: Json, path: string, ops: Op[], drops: Op[]): void {
  if (same(was, is)) return;
  if (isPlainObject(was) && isPlainObject(is)) {
    // what is something else now has nothing in common with what it was
    if (/^things\/[^/]+$/.test(path) && was.is !== is.is) {
      for (const name of ['is', 'ver', 'fill', 'look']) {
        const to = is[name];
        if (to !== undefined) ops.push({ do: 'set', at: `${path}/${name}`, to });
      }
      walk(
        { ...was, is: 0, ver: 0, fill: 0, look: 0 },
        { ...is, is: 0, ver: 0, fill: 0, look: 0 },
        path,
        ops,
        drops,
      );
      return;
    }
    const names = new Set([...Object.keys(is), ...Object.keys(was)]);
    for (const name of path ? names : inTurn(names)) {
      const at = path ? `${path}/${pathOf(name)}` : pathOf(name);
      const [a, b] = [was[name], is[name]];
      if (b === undefined) {
        if (a !== undefined) ops.push({ do: 'cut', at });
      } else if (a === undefined) ops.push({ do: 'set', at, to: b });
      else walk(a, b, at, ops, drops);
    }
    return;
  }
  if (byId(was) && byId(is) && (LISTS.has(path) || (was.length > 0 && is.length > 0))) {
    entries(was, is, path, ops, drops);
    return;
  }
  ops.push({ do: 'set', at: path, to: is });
}

function entries(
  was: readonly Named[],
  is: readonly Named[],
  path: string,
  ops: Op[],
  drops: Op[],
): void {
  const now = new Map(is.map((one, n) => [one.id, n]));
  const before = new Map(was.map((one) => [one.id, one]));
  // things leave after everything else has found its place, so a band goes only when nothing stands in it any more
  for (const one of was) if (!now.has(one.id)) drops.push({ do: 'drop', in: path, id: one.id });
  const kept = was.filter((one) => now.has(one.id)).map((one) => one.id);
  const still = longest(kept.map((id) => now.get(id) as number));
  let last: string | null = null;
  for (const [n, one] of is.entries()) {
    if (!before.has(one.id)) ops.push({ do: 'add', in: path, one, after: last });
    else if (!still.has(n)) ops.push({ do: 'move', in: path, id: one.id, after: last });
    last = one.id;
  }
  for (const one of is) {
    const had = before.get(one.id);
    if (had) walk(had, one, `${path}/${pathOf(one.id)}`, ops, drops);
  }
}

/** The longest run that is already in order: those entries don't have to move. */
function longest(places: readonly number[]): Set<number> {
  const best: number[] = [];
  const from: number[] = [];
  const ends: number[] = [];
  for (const [i, place] of places.entries()) {
    let n = 0;
    while (n < ends.length && (places[ends[n] as number] as number) < place) n++;
    from[i] = n > 0 ? (ends[n - 1] as number) : -1;
    ends[n] = i;
    best[i] = n + 1;
  }
  const run = new Set<number>();
  for (let i = ends.at(-1) ?? -1; i >= 0; i = from[i] as number) run.add(places[i] as number);
  return run;
}
