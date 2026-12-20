/**
 * The shapes of the two names an identity page is addressed by (data model, sections 4.4 and 4.5), as the
 * database holds them: written once here, so the website's calls, its page routes and the sample pages' seed
 * all ask the same question. `name-shapes.test.ts` reads the migration's own text and holds each function to
 * the database's constraint on a few dozen names, so the two can't drift apart.
 *
 * A shape says only what a name looks like. Whether a name is reserved, taken or held is the database's to
 * say (`identity.usernames`, `identity.reserved_slugs`), and the word lists are `reservedNames` and
 * `reservedSlugs`.
 */

/** A username: 3 to 30 characters, lower-case letters, digits and underscores, at least one letter. */
const USERNAME = /^[a-z0-9][a-z0-9_]{1,28}[a-z0-9]$/;

/** A link's slug: 1 to 30 characters, lower-case letters, digits and hyphens, a letter first, no hyphen last. */
const LINK_SLUG = /^[a-z]([a-z0-9-]{0,28}[a-z0-9])?$/;

/**
 * Whether the text is a username's shape (`identity.usernames_shape`): 3 to 30 lower-case letters, digits and
 * underscores, with a letter in it, a letter or digit at each end, and no two underscores in a row.
 */
export function isUsernameShape(name: string): boolean {
  return USERNAME.test(name) && /[a-z]/.test(name) && !name.includes('__');
}

/**
 * Whether the text is a link slug's shape (`identity.links_slug_shape`): 1 to 30 lower-case letters, digits and
 * hyphens, a letter first, no hyphen at the end or twice in a row.
 */
export function isLinkShape(slug: string): boolean {
  return LINK_SLUG.test(slug) && !slug.includes('--');
}
