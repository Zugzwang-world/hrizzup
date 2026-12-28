import type { Answers, FileFacts, Files, Json, Link, Page, Step, Switches } from '@hrizzup/page';
import type { PublicPageAnswer } from '@/lib/identity/answer.ts';
import type { Purge } from '@/lib/identity/purge.ts';
import type { Guest } from './calls/b.ts';

/**
 * Everything the builder keeps, as one interface: `store-database.ts` is the real one, `store-memory.ts` its stand-in in development.
 * Whoever calls hands in `me`, and the store itself refuses what isn't theirs (`Refusal`: `gone`, `not-yours`), so no caller can
 * forget to ask. A change is worked out and written while the page is held (`pages.hold`), so changes come one after another and none
 * has to be worked out twice.
 */

/** Who asks: the hash of this browser's draft cookie, and the signed-in person. An owner is either. */
export type Me = { secret: string | null; account: string | null };

export type PageSort = 'mine' | 'gift' | 'example';

/** Where a page stands for visitors: its name there, the version they see, and whether its owner has taken it off. */
export type LiveAt = { name: string; v: number; off: boolean };

export type PageRow = {
  id: string;
  sort: PageSort;
  rev: number;
  page: Page;
  /** What is known of the files it holds, placed or not, once they are here. */
  files: Files;
  /** Whether somebody signed in has kept it; until then it is this browser's alone. */
  isKept: boolean;
  live: LiveAt | null;
  started: Answers | null;
  made: string;
  touched: string;
};

/** A page in a list: enough for its card. */
export type PageLine = Pick<PageRow, 'id' | 'sort' | 'rev' | 'isKept' | 'live' | 'touched'> &
  Pick<Page, 'kind' | 'name'>;

/** A page as it was published. It never changes. `rev` is the draft's it was made from. */
export type Version = {
  v: number;
  rev: number;
  page: Page;
  files: Files;
  says: string | null;
  at: string;
};
export type VersionLine = Omit<Version, 'page' | 'files'>;

/** After something changed for visitors: where the page stands now, and which copies of it are old. */
export type Placed = { live: (LiveAt & { at: string }) | null; purge: Purge };

/**
 * What a public page is made from, whole: `shown` hasn't taken out yet what the link hides. Only `public.ts` may read it, and what a
 * private link must never say (whose page it is) isn't in it.
 */
export type Standing = { page: Page; files: Files; link: Switches; account?: string };

export type FileRow = {
  id: string;
  /** `doc`: a long text of an element, which is no picture or sound and has no facts. */
  sort: FileFacts['sort'] | 'doc';
  state: 'coming' | 'here';
  /** What the browser said it weighs, until it is here and has been weighed. */
  bytes: number;
  facts: FileFacts | null;
};
export type FileRows = { [id: string]: FileRow };
/** A file and the page it is sent for; null when it comes before there is one. */
export type FileAt = { id: string; page: string | null };

export interface Pages {
  /**
   * Starts a page under an id the caller made: the signed-in person's, or else this browser's. `files` are others sent for it, beside
   * those it names.
   */
  start(
    me: Me,
    row: Pick<PageRow, 'id' | 'page' | 'started' | 'sort'> & { files?: readonly string[] },
  ): Promise<void>;
  /** Refuses whoever doesn't hold this page, and does nothing else. */
  owns(me: Me, id: string): Promise<void>;
  get(me: Me, id: string): Promise<PageRow>;
  /** The page with its newest steps, at most `count`, oldest first. */
  open(me: Me, id: string, count: number): Promise<{ row: PageRow; steps: Step[] }>;
  list(me: Me): Promise<PageLine[]>;
  /** A signed-in person takes this browser's drafts. Answers which. */
  keep(me: Me): Promise<string[]>;
  /**
   * Everybody else who wants to change this page waits until `work` is done, and what it writes is kept all together or not at all.
   * `work` asks only what it is handed, never the store itself, does nothing slow, and may be run again from the start.
   */
  hold<T>(me: Me, id: string, work: (held: Held) => Promise<T>): Promise<T>;
}

/** A step without what it changed: enough for the history, and to find what takes back what. */
export type StepLine = Omit<Step, 'ops' | 'back'>;
export type StepNew = Omit<Step, 'n' | 'at'>;

/** A page while nobody else can change it. */
export type Held = {
  row: PageRow;
  /** Those of these files that may stand on this page, on their way or here. */
  files(ids: readonly string[]): Promise<FileRows>;
  /** The page's history, oldest first. */
  lines(): Promise<StepLine[]>;
  /** Whole steps by their numbers; those that aren't kept any more are left out. */
  steps(numbers: readonly number[]): Promise<Step[]>;
  /**
   * Writes the page and the steps that lead to it (1 to `STEPS_AT_ONCE`), and answers null; or, when some of them (by `ref`) were
   * written before, writes nothing and answers the numbers those have.
   */
  write(page: Page, steps: readonly StepNew[]): Promise<Map<string, number> | null>;
  since(rev: number): Promise<Since>;
};
export const STEPS_AT_ONCE = 200;

/**
 * What happened to a page: the steps, with the files they name; or, when they are too many or folded away, the whole page with its
 * newest steps (`STEPS_OPENED`).
 */
export type Since = { rev: number; files: Files; steps: Step[]; page?: Page };
/** How much of the history comes with a page. */
export const STEPS_OPENED = 100;

export interface Steps {
  since(me: Me, id: string, rev: number): Promise<Since>;
  /** Whole steps before a number, the newest `count` of them, oldest first, and the number of the oldest that is kept. */
  list(
    me: Me,
    id: string,
    before: number | null,
    count: number,
  ): Promise<{ steps: Step[]; oldest: number | null }>;
}

export interface FilesKept {
  /** Announces a file under an id the caller made; said twice, it is one. */
  add(me: Me, file: FileAt & Pick<FileRow, 'sort' | 'bytes'>): Promise<FileRow['state']>;
  /** Those of these files the asker may put on a page. */
  known(me: Me, ids: readonly string[]): Promise<FileRows>;
  /** A file is in storage, under `objects`. Said twice, the first stands. */
  here(me: Me, file: FileAt, facts: FileFacts, objects: readonly string[]): Promise<FileFacts>;
}

/** Objects in storage whose file is gone. */
export interface Trash {
  /** Some for the caller to remove, each given to one caller only. */
  take(count: number): Promise<string[]>;
  done(objects: readonly string[]): Promise<void>;
}

export interface Docs {
  add(me: Me, page: string, id: string, body: Json): Promise<void>;
  /** For its owner, or for anybody once a published page names it. */
  get(me: Me, id: string): Promise<Json>;
}

/** What is changed about a link. `show` and `hide` are only what was just switched: what goes to one side leaves the other. */
export type LinkChange = Partial<Pick<Link, 'name' | 'show' | 'hide' | 'news' | 'off' | 'code'>> & {
  ends?: string | null;
};
export type LinkNew = Pick<Link, 'id' | 'name' | 'show' | 'hide' | 'ends'> & { code: string };

export interface Links {
  /** The main one first, which every page has from the start; and where the page stands. */
  list(me: Me, page: string): Promise<{ links: Link[]; live: LiveAt | null }>;
  /** Makes a private one. Said twice, it is one. */
  make(me: Me, page: string, link: LinkNew): Promise<Link>;
  /** Holds for visitors at once, without publishing. */
  set(
    me: Me,
    page: string,
    link: string,
    change: LinkChange,
  ): Promise<{ link: Link; purge: Purge }>;
  /** Throws a private one away; its address opens nothing from then on. */
  drop(me: Me, page: string, link: string): Promise<void>;
}

export interface Versions {
  /**
   * Publishes the draft as it stands at `rev`, at one of the person's addresses or at a new one; null when the draft has moved on.
   * Another page that stands there is only taken down with `replace`.
   */
  publish(
    me: Me,
    id: string,
    what: { rev: number; name: string; replace: boolean; says: string | null },
  ): Promise<Placed | null>;
  /** The newest first. */
  list(me: Me, id: string): Promise<VersionLine[]>;
  get(me: Me, id: string, v: number): Promise<Version>;
  /** Takes the page off its address, its private links with it, or puts it back. */
  hide(me: Me, id: string, off: boolean): Promise<Placed>;
}

/** An address somebody runs. */
export type Address = { name: string; kind: Page['kind'] };

export interface Live {
  /** What stands at an address; `other` is a page of the first kind, a name that moved, or why there is nothing. */
  at(name: string, word: string | null): Promise<Standing | { other: PublicPageAnswer }>;
  /** What a private code opens; null for every other, whatever the reason. */
  behind(code: string): Promise<Standing | null>;
  /** The addresses of whoever is signed in. */
  mine(me: Me): Promise<Address[]>;
  /** Those of these addresses that nobody has and anybody could, in the same order. */
  free(names: readonly string[]): Promise<string[]>;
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
  trash: Trash;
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
