/**
 * The link slugs Hrizzup keeps for itself (data model, section 6.3): a person's page has views at
 * `hrizzup.com/<username>/<slug>` (`/work`, `/dating`), and a few sub-addresses belong to the site or to the page's
 * machine-readable forms (`/<username>/card`, `/<username>/json`, `/<username>/og`), so no link may take one.
 *
 * This list is the only definition of the words. The database holds the same words as the rows of
 * `identity.reserved_slugs`, seeded by its migration, and a guard keeps the two in step:
 *
 *   - `infra/supabase/tests/identity/reserved_names.test.ts` fails if the database's rows differ from this list in
 *     any word.
 *
 * Adding a word: add it to the database first, in its own migration (`on conflict (slug) do nothing`), then here. A new
 * sub-address under `app/[username]/` must use a word already here (from the pages' phase, P1.4, a guard in the
 * website checks it). A word a person may already be using as a link goes to the founder first.
 *
 * Sorted, one word to a line, so a change is easy to read and a repeat is easy to see.
 */
export const reservedSlugs: readonly string[] = [
  'admin',
  'api',
  'card',
  'communities',
  'edit',
  'embed',
  'entries',
  'events',
  'feed',
  'guests',
  'image',
  'index',
  'json',
  'llms',
  'manifest',
  'members',
  'met',
  'og',
  'opengraph',
  'people',
  'preview',
  'print',
  'qr',
  'remix',
  'resume',
  'robots',
  'rss',
  'settings',
  'share',
  'sitemap',
  'text',
  'versions',
];
