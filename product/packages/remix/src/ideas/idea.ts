import type { FileFacts } from '@hrizzup/page';
import type { Band, Page, Thing } from '../page.ts';
import type { SaidMove } from '../vocabulary.ts';

/** What kind of thing something looks like. Four ideas beside each other are four different kinds. */
export type LooksLike =
  | 'sign'
  | 'paper'
  | 'words'
  | 'picture'
  | 'wall'
  | 'ground'
  | 'room'
  | 'row'
  | 'lines'
  | 'table'
  | 'object';

/** What one thing holds, as far as an idea wants to know. */
export type Holds = {
  /** Its words, the main ones first. */
  readonly words: readonly string[];
  readonly picture?: string;
  readonly pictures: number;
  readonly links: number;
  /** The list it shows. */
  readonly list?: { readonly id: string; readonly pictures: number; readonly days: number };
};

/** Where an idea is wanted. */
export type At = {
  readonly page: Page;
  readonly thing: Thing;
  readonly band: Band;
  /** Nothing else is in its band. */
  readonly alone: boolean;
  readonly holds: Holds;
  /** Photos somewhere else on the page, the nearest first. */
  readonly photos: readonly string[];
  readonly files: Readonly<Record<string, FileFacts>>;
};

/** One idea made of our own moves. It answers the moves, or nothing where it makes no sense. */
export type Idea<Where> = {
  readonly id: string;
  /** Three to six words, enough to tell four small pictures apart. */
  readonly label: string;
  readonly why: string;
  readonly like: LooksLike;
  /** It is about where on the page it stands, so the page is what has to be seen. */
  readonly seen?: 'page';
  readonly to: (at: Where) => SaidMove[] | undefined;
};
