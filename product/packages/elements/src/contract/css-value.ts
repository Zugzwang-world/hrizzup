/**
 * The database's CSS value check, line for line: `identity._css_balanced` and `identity._css_value_ok`
 * (migration 20261219203500_identity_pages.sql, section 2). A token value that passes is safe to write into
 * a stylesheet: 1 to 200 characters of a small ASCII set, no comment, no function that fetches something, and
 * every quote and parenthesis closed. `infra/supabase/tests/identity/element_records.test.ts` proves, on a fresh
 * database, that the two answer the same for every value in the shared tables and the records.
 */

/** How many characters Postgres counts (`char_length`): code points, so an emoji is one. */
export function codePoints(text: string): number {
  let count = 0;
  for (const _ of text) count++;
  return count;
}

/**
 * True when every quote and parenthesis closes, read left to right as CSS reads them: a quote opens a string
 * that ends at the next quote of the same kind (none ahead is false); outside strings a parenthesis opens or
 * closes a level, and a level below zero is false; at the end every string and level must be closed.
 */
export function cssBalanced(value: string): boolean {
  if (!/["'()]/.test(value)) return true;
  let depth = 0;
  let openQuote: string | null = null;
  for (const c of value) {
    if (openQuote !== null) {
      if (c === openQuote) openQuote = null;
    } else if (c === '"' || c === "'") {
      openQuote = c;
    } else if (c === '(') {
      depth++;
    } else if (c === ')') {
      depth--;
      if (depth < 0) return false;
    }
  }
  return openQuote === null && depth === 0;
}

const SAFE_CHARACTERS = /^[A-Za-z0-9 #%.,()+*/"'-]*$/;
const COMMENT_OR_LINE = /\/\*|\*\/|\/\//;
// The SQL's `[[:space:]]` is `\s` here: the character set above leaves the plain space as the only white space.
const FETCHING_FUNCTION =
  /(^|[^a-z0-9-])(-[a-z]+-)?(url|image|image-set|cross-fade|element|paint|src|expression)\s*\(/i;

/** `identity._css_value_ok`: a token value that is safe to write into a stylesheet. */
export function cssValueOk(value: string): boolean {
  if (typeof value !== 'string') return false;
  const length = codePoints(value);
  if (length < 1 || length > 200) return false;
  if (!SAFE_CHARACTERS.test(value)) return false;
  if (COMMENT_OR_LINE.test(value)) return false;
  if (FETCHING_FUNCTION.test(value)) return false;
  return cssBalanced(value);
}
