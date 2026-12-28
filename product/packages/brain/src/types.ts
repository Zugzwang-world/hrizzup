import type { Op } from './page.ts';
import type { Colour, Doing, Era, Goes, Job, Kind, Made, Mood, Verb } from './words.ts';

/** Some words of the fixed lists: what a choice tells, what a pattern is about, what a person likes. */
export type Facets = {
  job?: readonly Job[];
  kind?: readonly Kind[];
  mood?: readonly Mood[];
  goes?: readonly Goes[];
  made?: readonly Made[];
  era?: readonly Era[];
  colour?: readonly Colour[];
  doing?: readonly Doing[];
};

/** How we know one part of a card. */
export type How = 'measured' | 'inherited' | 'written' | 'said' | 'guessed';

/** What a thing, a look, a whole page or a found picture is. A description, never a verdict. */
export type Card = {
  id: string;
  sort: 'element' | 'core' | 'own' | 'look' | 'page' | 'find' | 'remix';
  job: readonly Job[];
  kind: Kind;
  mood: readonly Mood[];
  goes: readonly Goes[];
  made: readonly Made[];
  era: Era;
  doing: Doing;
  colours: readonly Colour[];
  /** 0 to 100 each. */
  loud: number;
  full: number;
  dark: number;
  warm: number;
  moves: number;
  straight: number;
  /** What can be poured in, what can be lifted off, what stands open for somebody's own things. */
  takes: readonly string[];
  gives: readonly string[];
  /** Its open places, and what an answer tells: 'words/sixth|what they touch every day'. */
  opens: readonly string[];
  /** The card it was made from. */
  from?: string;
  how?: Partial<Record<string, How>>;
  /** Needs what visitors leave, which pages can't hold yet. */
  waits?: true;
};

/** One thing somebody did with things, said in card words only. */
export type Move = { verb: Verb; what: Facets; onto?: Facets; on: Facets; stayed: boolean };

/** What one page is like and what its owner likes, read from the page and seen by its owner. */
export type Taste = {
  likes: Facets;
  no: Facets;
  /** Every line we believe, with where it comes from. The owner can cross out each. */
  told: readonly { line: string; from: string }[];
  /** Ids of ideas answered with "Never", and lines crossed out. */
  never?: readonly string[];
};

/** What a person says when they come in (the first-page maker's input). */
export type AnswersLike = {
  kind: 'person' | 'business' | 'organisation';
  name: string;
  line?: string;
  for?: readonly string[];
  loves?: readonly string[];
  told?: Facets;
  city?: string;
  files?: readonly string[];
  link?: string;
  words?: string;
  gift?: { to: string; from: string };
};

/** What an idea asks for, when only the person has it. */
export type Ask = {
  ask: string;
  takes:
    | 'line'
    | 'words'
    | 'picture'
    | 'song'
    | 'place'
    | 'day'
    | 'link'
    | 'hours'
    | 'list'
    | 'sound';
  /** What their answer tells us, in plain words. Shown to them, and theirs to cross out. */
  tells: string;
};

/** One possibility for one page. */
export type Idea = {
  /** The same idea on the same thing has the same id, so "Never" is kept. */
  id: string;
  pattern: string;
  verb: Verb;
  /** What the person reads. */
  says: string;
  /** Why here, about this page. Never "popular". */
  why: string;
  /** What the history says once it's done. */
  done: string;
  /** What it touches, so it can stand where it belongs. */
  on: { thing?: string; band?: string; list?: string };
  asks?: Ask;
  /** Carried over from a world far from this page. */
  far: boolean;
  /** What its names stand for on this page. Used by `take`. */
  bound: Readonly<Record<string, string>>;
};

/** An idea carried out: finished steps, and the line for the history. */
export type Taken = { ops: Op[]; says: string };

/** One of four varied concepts for a thing. */
export type Concept = {
  id: string;
  /** Three to six words that say the idea. */
  says: string;
  why: string;
  verb: Verb;
  /** What it becomes: an element's key, or one of our own things. */
  is: string;
  kind: Kind;
  far: boolean;
  ops: Op[];
};

export type Picked = { is: string; ver: number; why: string; card: Card };

export type Broken = { code: 'empty' | 'unreadable' | 'cut' | 'lost'; id?: string; says: string };
