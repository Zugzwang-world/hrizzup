/**
 * Edge tags: the check that a tag is one Vercel takes (`Vercel-Cache-Tag`).
 *
 * A tag is printable ASCII with no space and no comma, under 256 bytes, and a response carries at
 * most 8 of ours (Vercel allows 128). A builder of tags refuses anything else, so a comma can't get
 * in through an ID or a name, and a tag never holds anything personal.
 *
 * - **No Node-only code,** so a page may import this file (`@hrizzup/social/tags`).
 */

/** Vercel's tag size limit is 256 bytes; ours stay under it. */
export const MAX_TAG_BYTES = 255;
/** The most tags one response carries. */
export const MAX_TAGS_PER_RESPONSE = 8;

/** Printable ASCII but the space and the comma: a tag travels in an HTTP header, which is bytes. */
const TAG = /^[\x21-\x2b\x2d-\x7e]+$/;

/**
 * Whether Vercel would take the tag as a header value: printable ASCII with no space and no comma, not
 * empty, under 256 bytes (ASCII, so a byte is a character).
 */
export function isValidTag(tag: unknown): tag is string {
  return typeof tag === 'string' && tag.length <= MAX_TAG_BYTES && TAG.test(tag);
}

/**
 * A response's tags, checked: each one valid, repeats dropped (the first of each kept, in order),
 * at most 8. Throws a TypeError for a tag Vercel would refuse and a RangeError for too many, since
 * either is a mistake in the code that chose them.
 */
export function checkedTags(tags: readonly string[]): string[] {
  const unique: string[] = [];
  for (const tag of tags) {
    if (!isValidTag(tag)) {
      throw new TypeError(
        `${JSON.stringify(tag)} is not a tag Vercel takes: no commas, spaces, non-ASCII characters or more than ${MAX_TAG_BYTES} bytes`,
      );
    }
    if (!unique.includes(tag)) unique.push(tag);
  }
  if (unique.length > MAX_TAGS_PER_RESPONSE) {
    throw new RangeError(
      `A response carries at most ${MAX_TAGS_PER_RESPONSE} tags, not ${unique.length}`,
    );
  }
  return unique;
}
