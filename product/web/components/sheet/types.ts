import type { FileFacts, Page } from '@hrizzup/page';
import type { ReactNode } from 'react';
import type { Dress } from './ground.ts';

/** `show`: a visitor's page. `edit`: in the studio. `still`: for a photograph, nothing moves. */
export type Mode = 'show' | 'edit' | 'still';

/** Somebody the page's owner met and said yes to. */
export type Met = {
  id: string;
  name: string;
  line: string;
  day: string;
  place?: string;
  /** Their own page's address. */
  page?: string;
  face?: string;
};

/** The address of each thing's own still, by the thing's id. */
export type Stills = Readonly<Record<string, string>>;

export type SheetProps = {
  page: Page;
  /** The room's id, `''` for the front page. */
  room?: string;
  files: Readonly<Record<string, FileFacts>>;
  /** Photographs of single things, by the thing's id. */
  stills?: Stills;
  mode?: Mode;
  /** Whether elements may wake at all. */
  awake?: boolean;
  met?: readonly Met[];
  /** Where the page's own addresses begin: `/mali`, `/link/…`. */
  base?: string;
  /** It stands below the first screen (a window on the front), so its first picture isn't fetched at once either. */
  later?: boolean;
  /** What the clock says where the page's owner is, for a page that follows it: 21.5 is half past nine in the evening. */
  hour?: number | undefined;
  /** What stands under the last part, in the page's own look: "Write to Mali". */
  foot?: ReactNode;
};

/** What every part of the sheet is handed. */
export type Drawn = Required<
  Pick<SheetProps, 'page' | 'files' | 'stills' | 'mode' | 'awake' | 'met'>
> & { now: Dress };
