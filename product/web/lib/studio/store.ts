import type { Answers, FileFacts, Files, Json, Link, Page, Step } from '@hrizzup/page';
import type { Guest } from './calls/b.ts';

/**
 * Everything the builder keeps, as one interface: `store-memory.ts` is the stand-in in development, the database comes in its place
 * with the same functions. Whoever calls hands in `me`, and the store itself refuses what isn't theirs (`Refusal`: `gone`,
 * `not-yours`), so no caller can forget to ask. The order of changes is the store's: `steps.write` writes only on the revision it was
 * worked out for.
 */

/** Who asks: the hash of this browser's draft cookie, and the signed-in account. An owner holds either. */
export type Me = { secret: string | null; account: string | null };

export type PageSort = 'mine' | 'gift' | 'example';

export type PageRow = {
  id: string;
  sort: PageSort;
  rev: number;
  page: Page;
  /** The account that has kept it; null while only this browser holds it. */
  account: string | null;
  started: Answers | null;
  made: string;
  touched: string;
};

/** A page as it was published. It never changes. */
export type Version = { v: number; page: Page; files: Files; says: string; at: string };

/**
 * A link as it is kept. `known` is everything on the page its owner has seen with it, `fresh` what came since and is hidden for that
 * reason alone (`links.ts`).
 */
export type LinkRow = Link & { known: string[]; fresh: string[] };

/** What stands at a public address before `shown` has taken out what the link hides. Never hand this on. */
export type Standing = { id: string; name: string; version: Version; link: LinkRow };

export type FileRow = {
  id: string;
  page: string;
  sort: FileFacts['sort'];
  state: 'coming' | 'here';
  /** What the browser said it is and weighs. Never believed. */
  type: string;
  bytes: number;
  /** While it is coming, only what its owner's own browser said about it, for their eyes alone. */
  facts: FileFacts;
};

export interface Pages {
  start(me: Me, row: Pick<PageRow, 'id' | 'page' | 'started' | 'sort'>): Promise<void>;
  get(me: Me, id: string): Promise<PageRow>;
  list(me: Me): Promise<PageRow[]>;
  /** A signed-in person takes this browser's drafts. */
  keep(me: Me): Promise<void>;
}

export interface Steps {
  /** Writes the page and its new steps if it still stands at `was`; false when somebody was quicker. */
  write(me: Me, id: string, was: number, page: Page, steps: Step[]): Promise<boolean>;
  /** The steps after `rev`; null when some of them have been folded away, so only the whole page helps. */
  since(me: Me, id: string, rev: number): Promise<Step[] | null>;
  /** All that are kept, and the page they start from. */
  list(me: Me, id: string): Promise<{ first: Page; steps: Step[] }>;
}

export interface FilesKept {
  add(me: Me, row: Omit<FileRow, 'state'>): Promise<void>;
  get(me: Me, id: string): Promise<FileRow>;
  here(me: Me, id: string, facts: FileFacts): Promise<void>;
  /** The facts of those of these files that are here, whoever's they are: an id can't be guessed. */
  facts(ids: readonly string[]): Promise<Files>;
  /** Every file of a page, placed or not. */
  of(me: Me, page: string): Promise<Files>;
}

export interface Docs {
  add(me: Me, page: string, id: string, body: Json): Promise<void>;
  /** For its owner, or for anybody once a published page names it. */
  get(me: Me, id: string): Promise<Json>;
}

export interface Links {
  list(me: Me, page: string): Promise<LinkRow[]>;
  put(me: Me, page: string, link: LinkRow): Promise<void>;
  drop(me: Me, page: string, link: string): Promise<void>;
  /** What a private code opens, whatever its state: `public.ts` decides whether it is open. */
  byCode(code: string): Promise<Standing | null>;
}

export interface Versions {
  /** The new version, the address and what it changes on every link, all at once or not at all. */
  publish(
    me: Me,
    id: string,
    what: { name: string; page: Page; files: Files; says: string; links: LinkRow[] },
  ): Promise<{ v: number; at: string }>;
  list(me: Me, id: string): Promise<Version[]>;
}

export interface Live {
  /** What stands at a name. */
  byName(name: string): Promise<Standing | null>;
  /** The name an account has, and which page and version stand there. */
  of(account: string): Promise<{ name: string; page: string; v: number } | null>;
  /** Whether a name is free for this account. */
  isFree(name: string, account: string | null): Promise<boolean>;
}

/** Who is on a page right now. */
export type Here = { screens: number; ai?: Guest };
export interface Presence {
  /** This screen is there. Answers who is. */
  seen(me: Me, page: string, screen: string): Promise<Here>;
}

/** The rows of what comes later, so everybody writes against the same shapes. */
export type Talk = {
  id: string;
  name: string;
  reach?: string;
  turn: 'owner' | 'writer';
  met?: string;
  blocked: boolean;
  last: string;
  messages: Message[];
};
export type Message = {
  id: string;
  side: 'owner' | 'writer';
  body: string;
  about?: { id: string; title: string };
  at: string;
};
export type GiftRow = {
  page: string;
  code: string;
  to: string;
  from: string;
  words?: string;
  day?: string;
  opened?: string;
  kept?: string;
  show: { giver: boolean; keeper: boolean };
};
export type Meeting = {
  id: string;
  name: string;
  line: string;
  reach?: string;
  day: string;
  place?: string;
  /** The other one's own page, if they have one. */
  page?: string;
  state: 'waits' | 'shown' | 'away';
  back: boolean;
  at: string;
};
export type Remix = {
  id: string;
  slug: string;
  sort: 'look' | 'thing' | 'light' | 'way' | 'page';
  /** The element, or the remix, it was made from. */
  of: string;
  body: Json;
  still?: string;
  by?: string;
  state: 'waits' | 'live' | 'away';
  says: string;
  at: string;
};
export type Feature = {
  place: number;
  part: 'journey' | 'here' | 'others';
  what: Json;
  says: string;
  at: string;
};
export type StillRow = { hash: string; state: 'wanted' | 'here'; wide: number; tall: number };

export interface Store {
  pages: Pages;
  steps: Steps;
  files: FilesKept;
  docs: Docs;
  links: Links;
  versions: Versions;
  live: Live;
  presence: Presence;
  /** Not kept anywhere yet: their calls answer `not-here`. */
  stills?: { want(me: Me, page: string, hashes: string[]): Promise<StillRow[]> };
  talks?: { pile(me: Me): Promise<Talk[]> };
  gifts?: { byCode(code: string): Promise<GiftRow | null> };
  meetings?: { list(me: Me): Promise<Meeting[]> };
  remixes?: { list(): Promise<Remix[]> };
  features?: { list(): Promise<Feature[]> };
}
