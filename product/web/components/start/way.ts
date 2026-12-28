/**
 * A way of coming in, as data: a plain form, a survey, a profiler. `/start` draws whatever it says, so a new way needs no code here.
 * Every way ends in the same `Answers`, which is all the maker of the first pages sees.
 */
export type Way = {
  id: string;
  title: string;
  says?: string;
  asks: readonly Ask[];
  results?: readonly Result[];
};

export type Ask = {
  id: string;
  ask: string;
  /** A line under the question. */
  says?: string;
  /** `this-or-that` has two choices; so has `between`, whose choices are the two ends. */
  as: 'one' | 'some' | 'picture' | 'this-or-that' | 'type' | 'photo' | 'between';
  choices?: readonly Choice[];
  /** `false`: it can't be left out. */
  skip?: boolean;
  /** Which part of the answers it fills: `name`, `for`, `loves`, `words`, `link` and so on. */
  fills?: string;
  /** `some`: how many at most, and whether somebody may add their own. */
  most?: number;
  own?: boolean;
  /** `type`: what kind of thing is typed. */
  typed?: 'name' | 'words' | 'link';
  /** What stands in the empty field. */
  such?: string;
  /** The question after this one, when it isn't the next in the list. */
  goto?: string;
};

export type Choice = {
  id: string;
  says: string;
  note?: string;
  picture?: string;
  /** What choosing it tells, in the brain's words. */
  tells?: Tells;
  /** The question this answer leads to; `end` ends the way. */
  goto?: string;
};

export type Tells = Readonly<Record<string, unknown>>;

export type Result = { id: string; title: string; says: string; picture?: string; when: Tells };

/** What somebody answered to one question. */
export type Given = {
  picked?: readonly string[];
  /** What they typed. */
  typed?: string;
  /** What they added to the choices in their own words. */
  own?: readonly string[];
  /** `between`: 0 to 100. */
  at?: number;
  photo?: Photo;
};

/** A photo as it lies on the person's own device. It is sent nowhere before they keep a page. */
export type Photo = { url: string; wide: number; tall: number; bytes: number };

/** All answers so far, by the question's id. Going back never takes one away. */
export type Givens = Readonly<Record<string, Given | undefined>>;

/** Where a way ends. */
export const END = 'end';

export const isAnswered = (given: Given | undefined): boolean =>
  Boolean(
    given &&
      (given.picked?.length ||
        given.own?.length ||
        given.typed?.trim() ||
        given.photo ||
        given.at !== undefined),
  );

/** The question that comes after this one, or `null` at the end. */
export function after(way: Way, givens: Givens, id: string): string | null {
  const at = way.asks.findIndex((ask) => ask.id === id);
  const ask = way.asks[at];
  if (!ask) return null;
  const picked = givens[id]?.picked?.[0];
  const goto = ask.choices?.find((choice) => choice.id === picked)?.goto ?? ask.goto;
  const next = goto ?? way.asks[at + 1]?.id;
  return next && next !== END && way.asks.some((one) => one.id === next) ? next : null;
}

/** The questions somebody passes with these answers, from the first to the end. A way that leads in a circle ends where it closes. */
export function route(way: Way, givens: Givens): string[] {
  const passed: string[] = [];
  let id: string | null = way.asks[0]?.id ?? null;
  while (id && !passed.includes(id)) {
    passed.push(id);
    id = after(way, givens, id);
  }
  return passed;
}

/**
 * Where somebody may stand who asks for `wanted` (an address opened again, the browser's own back): there, when the way leads
 * there and nothing that can't be left out is missing on the way, or else at the first question that still needs an answer. `ends`
 * are the screens after the questions; an address nobody made leads to the beginning.
 */
export function settle(way: Way, givens: Givens, wanted: string, ends: readonly string[]): string {
  const passed = route(way, givens);
  const asks = new Map(way.asks.map((ask) => [ask.id, ask]));
  const stop = passed.findIndex((id) => asks.get(id)?.skip === false && !isAnswered(givens[id]));
  const at = passed.indexOf(wanted);
  if (at === -1 && !ends.includes(wanted)) return passed[0] ?? wanted;
  if (stop !== -1 && (at === -1 || at > stop)) return passed[stop] ?? wanted;
  return wanted;
}
