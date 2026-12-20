/**
 * The two times that are built on each other (docs/design/pages.md, sections 3.1 and 3.2): how long a page's one read may take,
 * and how long after a write the second purge waits. Together here so neither can move alone: `purge.test.ts` holds the second
 * to the first plus 2 seconds.
 */

/**
 * A render's read of `identity.public_page` stops after this long (a statement timeout): a read that was begun before a write
 * committed can therefore store its copy at most this long, plus the time to draw it, after the commit.
 */
export const PAGE_READ_TIMEOUT_MS = 3000;
