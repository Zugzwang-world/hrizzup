/**
 * What the database's two public reads answer (docs/design/identity-machine.md, section 11.3, rule 7): `identity.public_page` and
 * `identity.directory`, as plain types. Kept apart from `page.ts` (which reads, with the database's driver and React's cache) so
 * the forms (`forms/`), which the database's own test builds from real answers, import the shapes without importing anything that
 * runs. This file imports nothing.
 */

/** What a page's answer says about one of its views. */
export type PublicLink = { readonly slug: string | null; readonly title: string | null };

/** One element of a found page, as `identity.public_page` answers it. */
export type PublicElement = {
  readonly id: string;
  readonly element: string;
  readonly version: number;
  readonly kind: string;
  readonly settings: unknown;
  readonly layout?: unknown;
};

/** What `identity.public_page(username, link)` answers (a migration's `public_page`; data model, section 8). */
export type PublicPageAnswer =
  | { readonly found: false; readonly reason: 'no_name' | 'no_link' | 'unpublished' }
  | {
      readonly found: false;
      readonly redirect: { readonly username: string; readonly link: string | null };
    }
  | {
      readonly found: true;
      readonly account: {
        readonly id: string;
        readonly kind: string;
        readonly username: string;
        readonly display_name: string;
        readonly listed: boolean;
        readonly claimed: boolean;
        /** When the account was made: UTC, ISO 8601, with the fraction as long as it needs to be. */
        readonly created_at: string;
      };
      readonly page: { readonly theme: unknown; readonly layout: unknown };
      readonly link: {
        readonly slug: string | null;
        readonly title: string | null;
        readonly listed: boolean;
      };
      readonly links: readonly PublicLink[];
      readonly elements: readonly PublicElement[];
      readonly version: { readonly number: number; readonly published_at: string };
    };

/** What `identity.directory(after, size)` answers: the listed, claimed accounts with a live page, newest first, and where the next page starts. */
export type DirectoryAnswer = {
  readonly accounts: readonly {
    readonly username: string;
    readonly display_name: string;
    readonly kind: string;
    readonly published_at: string;
  }[];
  readonly next: string | null;
};
