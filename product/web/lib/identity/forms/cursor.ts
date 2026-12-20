/**
 * The list's cursor (docs/design/identity-machine.md, section 11.3, rule 15): what `identity.pages.list` gives as `next` and takes as
 * `cursor`. It is opaque to a caller, and today it is base64url of `dir1:<the last account's ID>`: the database's `directory` takes
 * that ID as the keyset to continue after. Anything that isn't exactly one of these is no cursor, so a caller can't send the database
 * a value of its own making.
 */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const PREFIX = 'dir1:';

function toBase64Url(text: string): string {
  return btoa(text).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** The cursor that continues after the account `id` (a lower-case UUID, as the database writes one). */
export function directoryCursor(id: string): string {
  return toBase64Url(`${PREFIX}${id}`);
}

/** The account ID a cursor continues after, or `null` for anything this list didn't give. */
export function directoryAfter(cursor: string): string | null {
  if (!/^[A-Za-z0-9_-]+$/.test(cursor)) return null;
  let text: string;
  try {
    text = atob(cursor.replace(/-/g, '+').replace(/_/g, '/'));
  } catch {
    return null;
  }
  if (!text.startsWith(PREFIX)) return null;
  const id = text.slice(PREFIX.length);
  // One canonical spelling: a cursor that decodes to a good ID but isn't the one we would have written is not ours.
  return UUID.test(id) && directoryCursor(id) === cursor ? id : null;
}
