/**
 * The text rules of a `text` and a `long_text` slot: the house's `one_line` and `plain_text`, as the database
 * holds them (`common.one_line` and `common.plain_text`, migration 20261219194822_identity_accounts.sql).
 *
 * Copied from `product/packages/api/src/social/common.ts` (`ONE_LINE`, `TEXT` and `CODE_CHECKS`): the contract
 * can't depend on `@hrizzup/api` (zod and the server), and moving both to `@hrizzup/core` would run the app's
 * checks too (design, section 4, package rule 6). Two tests keep the copy honest: `building_blocks.test.sql`
 * pins the database's side, and `infra/supabase/tests/identity/element_records.test.ts` pins this copy to the
 * database's two domains. Moving them to `@hrizzup/core` is a follow-up for whichever milestone next changes
 * the API.
 */

const CONTROLS = '\\u0000-\\u001f\\u007f-\\u009f';
const INVISIBLE =
  '\\u00ad\\u034f\\u0600-\\u0605\\u061c\\u06dd\\u070f\\u0890-\\u0891\\u08e2\\u115f-\\u1160\\u17b4-\\u17b5\\u180b-\\u180f\\u200b-\\u200c\\u200e-\\u200f\\u2028-\\u2029\\u202a-\\u202e\\u2060-\\u206f\\u3164\\ue000-\\uf8ff\\ufe00-\\ufe0d\\ufeff\\uffa0\\ufff0-\\ufffb';
/** The same controls without the new line, which a text may hold inside. */
const CONTROLS_BUT_NEW_LINE = '\\u0000-\\u0009\\u000b-\\u001f\\u007f-\\u009f';

/** A line of one or more characters: none of the above, and no space at either end. */
const ONE_LINE = new RegExp(
  `^[^${CONTROLS}${INVISIBLE} ](?:[^${CONTROLS}${INVISIBLE}]*[^${CONTROLS}${INVISIBLE} ])?$`,
);
/** Text that may run over several lines: as a line, with new lines allowed inside, never at an end. */
const PLAIN_TEXT = new RegExp(
  `^[^${CONTROLS}${INVISIBLE} ](?:[^${CONTROLS_BUT_NEW_LINE}${INVISIBLE}]*[^${CONTROLS}${INVISIBLE} ])?$`,
);

/**
 * The agreement's code checks (hidden characters, stacked variation selectors, stray joiners, a final new
 * line), which the database makes as `common.passes_code_checks`.
 */
const CODE_CHECKS = [
  /(?!\u{200D}|\u{FE0E}|\u{FE0F})[\p{Cf}\p{Co}\p{Cs}\p{Default_Ignorable_Code_Point}]/u,
  /[\u{FE00}-\u{FE0F}]{2}/u,
  /^\u{200D}|\u{200D}$|\u{200D}\u{200D}|[\n -~]\u{200D}|\u{200D}[\n -~]/u,
  /\n$/,
];

/** The most characters each domain holds (`char_length`); a field's own maximum is never higher. */
const DOMAIN_MAXIMUM = { one_line: 300, plain_text: 5000 } as const;

export type TextKind = 'one_line' | 'plain_text';

/** `true` when the text passes the domain's pattern, the code checks and the domain's length. */
export function textOk(value: string, kind: TextKind): boolean {
  if (typeof value !== 'string') return false;
  let length = 0;
  for (const _ of value) length++;
  if (length > DOMAIN_MAXIMUM[kind]) return false;
  const pattern = kind === 'one_line' ? ONE_LINE : PLAIN_TEXT;
  if (!pattern.test(value)) return false;
  return !CODE_CHECKS.some((rule) => rule.test(value));
}
