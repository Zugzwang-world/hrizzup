import type { Settings } from '@hrizzup/elements';

/**
 * A sample page as a file (docs/design/pages.md, section 5.4): one account, its links, and the library elements on them,
 * everything the seed (`../seed/core.ts`) needs to rebuild the page on staging, and nothing else. The content is made up:
 * addresses only under `example.com` and `example.org`, mail only `@example.com`, no `tel:`.
 *
 * An element is written once, under a name of the file's own, and each link lists the names it shows, in order. The same
 * name on two links is the same element, placed twice.
 */

/** One element of the library, as the database's `add_element` takes it. */
export type PageElement = {
  /** The library's key, such as `content/about-me-card`. */
  element: string;
  version: number;
  /** Only `for_visitors`: `for_you` shows nobody, and `with_visitors` is not available yet. */
  kind: 'for_visitors';
  /** `false` hides it on the live page (`set_shown`); left out, it shows. */
  shown?: false;
  settings: Settings;
};

/** The link every page has, exactly as `create_account` makes it: the database refuses any change to it. */
export type RootLink = {
  slug: null;
  title: null;
  listed: true;
  /** Names from the file's `elements`, in the order they are drawn. */
  elements: string[];
};

/** Any other link of the page (at most 19). */
export type OtherLink = {
  slug: string;
  title: string | null;
  listed: boolean;
  elements: string[];
};

export type AccountKind = 'person' | 'business' | 'organisation';

export type PageFile = {
  username: string;
  kind: AccountKind;
  displayName: string;
  listed: boolean;
  /** The root link first and once, then the others in the order the page lists them. */
  links: [RootLink, ...OtherLink[]];
  elements: Record<string, PageElement>;
};
