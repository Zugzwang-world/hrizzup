/**
 * Paging cursors for the console's lists (the invites and the agents).
 *
 * Every list pages by key with the API's `cursor`, `limit` and `next`. The database answers a page's
 * `next` as the key of the page's last row, and the API hands it out as an **opaque cursor**, sent back
 * exactly as it came. A client never builds one, so what's inside may change.
 *
 * - **A cursor is not signed.** It holds nothing secret and grants nothing: it only says where in a
 *   list the page starts. What stops a made-up one is that it must have exactly the shape of the list
 *   it is sent to, in the one form this code writes. Anything else, an edited one, one too long, is
 *   refused, and the call answers 400 with an issue on `cursor`. So nothing odd ever reaches the
 *   database, where it would be a 500.
 * - **No Node-only code,** so a page may import this file (`@hrizzup/social/cursor`).
 */

/** Cursors are under 200 characters, the most the API's `cursor` input takes. */
export const MAX_CURSOR_LENGTH = 199;

/**
 * The shapes, one for each way a list is ordered:
 * - `last`: the last ID itself, not wrapped in anything, for the lists in ID order (the console's
 *   invites and agents).
 */
export type CursorShapes = {
  last: string;
};
export type CursorKind = keyof CursorShapes;

/** A cursor that isn't one of the list it was sent to: the call answers 400 with an issue on `cursor`. */
export class CursorError extends Error {
  constructor(message = CURSOR_MESSAGE) {
    super(message);
    this.name = 'CursorError';
  }
}

/** What the issue on `cursor` says. */
export const CURSOR_MESSAGE =
  'This cursor is not from this list: send the `next` of the page before, exactly as it came';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

const uuid = (value: unknown): boolean => typeof value === 'string' && UUID.test(value);

/**
 * The cursor for a page's `next`: the database's key for the last row, as the API gives it out.
 * Throws a CursorError when the key isn't of the shape (the database's own answer always is, so that
 * is a bug).
 */
export function encodeCursor<K extends CursorKind>(kind: K, key: CursorShapes[K]): string {
  if (kind === 'last') {
    if (!uuid(key)) throw new CursorError('The last ID of a page must be a UUID');
    return key as string;
  }
  throw new CursorError(`There is no ${String(kind)} cursor`);
}

/** The cursor for a page's `next`: null when it is the last page. */
export function nextCursor<K extends CursorKind>(
  kind: K,
  key: CursorShapes[K] | null | undefined,
): string | null {
  return key === null || key === undefined ? null : encodeCursor(kind, key);
}

/**
 * The database's key inside a cursor, for the list of that shape. Throws a CursorError (the call
 * answers 400 with an issue on `cursor`: `CURSOR_MESSAGE`) for anything else: not text, 200
 * characters or more, or not a UUID in lower case.
 */
export function decodeCursor<K extends CursorKind>(kind: K, text: unknown): CursorShapes[K] {
  if (typeof text !== 'string' || text.length === 0 || text.length > MAX_CURSOR_LENGTH) {
    throw new CursorError();
  }
  if (kind === 'last' && uuid(text)) return text as CursorShapes[K];
  throw new CursorError();
}
