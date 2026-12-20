import { codePoints, cssValueOk } from './css-value.ts';
import { notJsonProblems } from './json.ts';
import { jsonbTextBytes } from './size.ts';
import type { Problem } from './types.ts';

/**
 * `identity._settings_ok`, in its order, after one check of our own (design, section 8.2).
 *
 * Settings are exactly `{"tokens": {...}, "slots": {...}}`: at most 40 tokens and 60 slots, token names
 * `--ik-...` (48 characters at most) with a safe CSS value, slot names a letter then letters, digits or
 * underscores (40 at most), 32 KB as `jsonb` text. It differs from the database in one way: it first refuses
 * what isn't plain JSON, which the database never receives, and so numbers written with an exponent, whose size
 * can't be counted the way Postgres prints them. Problems are capped at 50.
 */

export const MAX_PROBLEMS = 50;
export const SETTINGS_MAX_BYTES = 32_768;
export const MAX_TOKENS = 40;
export const MAX_SLOTS = 60;

const TOKEN_NAME = /^--ik-[a-z0-9]+(-[a-z0-9]+)*$/;
const SLOT_NAME = /^[a-z][a-z0-9_]{0,39}$/;

/** Empty when the settings fit the envelope. */
export function envelopeOk(settings: unknown): Problem[] {
  // 0. Plain JSON, over the whole value.
  const notJson = notJsonProblems(settings, '', MAX_PROBLEMS);
  if (notJson.length > 0) return notJson;
  // 1. A JSON object.
  if (typeof settings !== 'object' || settings === null || Array.isArray(settings)) {
    return [{ path: '', code: 'not_object' }];
  }
  // 2. At most 32,768 bytes of jsonb text.
  if (jsonbTextBytes(settings) > SETTINGS_MAX_BYTES) return [{ path: '', code: 'too_big' }];
  // 3. Exactly the keys tokens and slots, both objects.
  const keys = Object.keys(settings);
  if (keys.length !== 2 || !keys.includes('tokens') || !keys.includes('slots')) {
    return [{ path: '', code: 'bad_keys' }];
  }
  const { tokens, slots } = settings as { tokens: unknown; slots: unknown };
  const problems: Problem[] = [];
  for (const [name, part] of [
    ['tokens', tokens],
    ['slots', slots],
  ] as const) {
    if (typeof part !== 'object' || part === null || Array.isArray(part)) {
      problems.push({ path: name, code: 'not_object' });
    }
  }
  if (problems.length > 0) return problems;
  // 4. At most 40 tokens and 60 slots.
  const tokenEntries = Object.entries(tokens as { [name: string]: unknown });
  const slotNames = Object.keys(slots as { [name: string]: unknown });
  if (tokenEntries.length > MAX_TOKENS) problems.push({ path: 'tokens', code: 'too_many_tokens' });
  if (slotNames.length > MAX_SLOTS) problems.push({ path: 'slots', code: 'too_many_slots' });
  if (problems.length > 0) return problems;
  // 5. Token names and values, then slot names.
  for (const [name, value] of tokenEntries) {
    const path = `tokens.${name}`;
    if (!TOKEN_NAME.test(name) || codePoints(name) > 48) {
      problems.push({ path, code: 'bad_name' });
    } else if (typeof value !== 'string') {
      problems.push({ path, code: 'not_a_string' });
    } else if (!cssValueOk(value)) {
      problems.push({ path, code: 'unsafe_css' });
    }
  }
  for (const name of slotNames) {
    if (!SLOT_NAME.test(name)) problems.push({ path: `slots.${name}`, code: 'bad_name' });
  }
  return problems.slice(0, MAX_PROBLEMS);
}
