import { type ElementRecord, ownRecords } from '@hrizzup/page';
import type { Shelf as WholeShelf } from '@hrizzup/shelf';

/** Where elements are looked up; without a version, the newest. The page's own things (`own/…`) need no shelf. */
export type Shelf = Pick<WholeShelf, 'get'>;

const own: { readonly [key: string]: ElementRecord } = ownRecords;

/** The record of an element, or of one of our own things. One whose version is gone from the shelf is read by the newest. */
export const recordAt = (shelf: Shelf, key: string, version?: number): ElementRecord | undefined =>
  Object.hasOwn(own, key) ? own[key] : (shelf.get(key, version) ?? shelf.get(key));

/** Is it this one of the page's own things? */
export const isOwn = (record: Pick<ElementRecord, 'key'>, what: string): boolean =>
  record.key === `own/${what}`;

/** The working part of a core element stays what it is, and hours and people met are shown from one place only. */
export const stays = (is: string): boolean => /^(core\/|own\/(facts|met)$)/.test(is);
