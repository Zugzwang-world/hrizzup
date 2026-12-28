import type { Facets, Kind } from '@hrizzup/page';

/** A way of coming in, as data: the plain form, a playful profiler. A new one is written, never built. */
export type Way = {
  id: string;
  title: string;
  says: string;
  kind?: Kind;
  asks: Ask[];
  results?: Result[];
};

export type Ask = {
  id: string;
  ask: string;
  as: 'one' | 'some' | 'picture' | 'this-or-that' | 'type' | 'photo' | 'between';
  choices?: { id: string; says: string; picture?: string; tells: Facets; goto?: string }[];
  skip?: boolean;
  /** Which answer it fills: `name`, `line`, `for`, `loves`, `city`, `link`, `words`, `files`, `kind`. */
  fills?: string;
};

/** "You are ...": the one nearest to everything somebody chose. */
export type Result = { id: string; title: string; says: string; picture?: string; when: Facets };
