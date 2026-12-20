import { findRecord } from '../records/index.ts';
import { codePoints } from './css-value.ts';
import { dateOk } from './dates.ts';
import { envelopeOk, MAX_PROBLEMS } from './envelope.ts';
import { linkOk } from './links.ts';
import { textOk } from './text.ts';
import { tokenProblem } from './tokens.ts';
import type { ElementRecord, Field, Problem, ProblemCode } from './types.ts';

/**
 * The write path's check (design, sections 8.1, 8.3 and 8.4): settings against the exact `(key, version)`.
 * It refuses unknown names, wrong types, unknown choices and over-limit values, and checks link addresses as
 * section 8.5 says, so it is never looser than `identity._settings_ok`, which still runs behind it.
 *
 * Writes never send null settings: the database turns SQL `null` into `{"tokens": {}, "slots": {}}`, which
 * every record with a slot refuses (`missing_slot`), so the element could never be drawn. A new element starts
 * from `defaultSettings(record)`; every call passes the whole checked object, and sends the database
 * `JSON.stringify` of exactly the value it checked (design, section 8.1).
 */

export type CheckResult =
  | { readonly ok: true }
  | { readonly ok: false; readonly problems: Problem[] };

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const isPlainObject = (value: unknown): value is { [name: string]: unknown } =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function add(out: Problem[], path: string, code: ProblemCode): void {
  if (out.length < MAX_PROBLEMS) out.push({ path, code });
}

/** What is wrong with a value that is a leaf of the tree (anything but a list or a group), or `null`. */
function leafProblem(
  field: Exclude<Field, { kind: 'list' | 'group' }>,
  value: unknown,
): ProblemCode | null {
  switch (field.kind) {
    case 'text':
    case 'long_text': {
      if (typeof value !== 'string') return 'wrong_type';
      const length = codePoints(value);
      if (length < field.min) return 'too_short';
      if (length > field.max) return 'too_long';
      if (length === 0) return null;
      if (!textOk(value, field.kind === 'text' ? 'one_line' : 'plain_text')) return 'bad_text';
      if (field.kind === 'text' && field.pattern === 'slug' && !SLUG.test(value))
        return 'bad_pattern';
      return null;
    }
    case 'number': {
      if (typeof value !== 'number') return 'wrong_type';
      if (!Number.isFinite(value) || value < field.min || value > field.max) return 'out_of_range';
      return field.integer === true && !Number.isInteger(value) ? 'out_of_range' : null;
    }
    case 'boolean':
      return typeof value === 'boolean' ? null : 'wrong_type';
    case 'choice':
      if (typeof value !== 'string') return 'wrong_type';
      return field.options.some((option) => option.name === value) ? null : 'unknown_choice';
    case 'date':
      if (typeof value !== 'string') return 'wrong_type';
      return dateOk(value) ? null : 'bad_date';
    case 'link':
    case 'profile_link': {
      if (typeof value !== 'string') return 'wrong_type';
      if (value === '') return field.required === true ? 'bad_link' : null;
      return linkOk(value, field) ? null : 'bad_link';
    }
  }
}

/** One value against its field, collecting problems into `out` (at most 50 in all). */
export function checkField(field: Field, value: unknown, path: string, out: Problem[]): void {
  if (out.length >= MAX_PROBLEMS) return;
  if (field.kind === 'list') {
    if (!Array.isArray(value)) {
      add(out, path, 'wrong_type');
    } else if (value.length < field.min) {
      add(out, path, 'too_few');
    } else if (value.length > field.max) {
      add(out, path, 'too_many');
    } else {
      for (let i = 0; i < value.length; i++) checkField(field.of, value[i], `${path}[${i}]`, out);
    }
  } else if (field.kind === 'group') {
    if (!isPlainObject(value)) {
      add(out, path, 'wrong_type');
      return;
    }
    for (const name of Object.keys(value)) {
      if (!Object.hasOwn(field.fields, name)) add(out, `${path}.${name}`, 'unknown_field');
    }
    for (const [name, inner] of Object.entries(field.fields)) {
      if (Object.hasOwn(value, name)) checkField(inner, value[name], `${path}.${name}`, out);
      else add(out, `${path}.${name}`, 'missing_field');
    }
  } else {
    const code = leafProblem(field, value);
    if (code !== null) add(out, path, code);
  }
}

/** The slots against the record: every name, every value, then the record's own rule over them. */
export function slotProblems(
  record: ElementRecord,
  slots: { readonly [name: string]: unknown },
): Problem[] {
  const out: Problem[] = [];
  for (const name of Object.keys(slots)) {
    if (!Object.hasOwn(record.slots, name)) add(out, `slots.${name}`, 'unknown_slot');
  }
  for (const [name, slot] of Object.entries(record.slots)) {
    if (Object.hasOwn(slots, name)) checkField(slot, slots[name], `slots.${name}`, out);
    else add(out, `slots.${name}`, 'missing_slot');
  }
  if (out.length === 0 && record.refine) {
    out.push(...record.refine(slots).slice(0, MAX_PROBLEMS));
  }
  return out;
}

/** The tokens against the record: each name its own, each value its type's grammar. */
export function tokenProblems(
  record: ElementRecord,
  tokens: { readonly [name: string]: unknown },
): Problem[] {
  const out: Problem[] = [];
  for (const [name, value] of Object.entries(tokens)) {
    const path = `tokens.${name}`;
    const spec = Object.hasOwn(record.tokens, name)
      ? record.tokens[name as keyof typeof record.tokens]
      : undefined;
    if (!spec) {
      add(out, path, 'unknown_token');
      continue;
    }
    const code = typeof value === 'string' ? tokenProblem(spec, value) : 'not_a_string';
    if (code !== null) add(out, path, code);
  }
  return out;
}

/** `checkSettings` for a record already in hand. */
export function checkRecordSettings(record: ElementRecord, settings: unknown): CheckResult {
  const envelope = envelopeOk(settings);
  if (envelope.length > 0) return { ok: false, problems: envelope };
  const { tokens, slots } = settings as {
    tokens: { [name: string]: unknown };
    slots: { [name: string]: unknown };
  };
  const problems = [...tokenProblems(record, tokens), ...slotProblems(record, slots)];
  if (problems.length > 0) return { ok: false, problems: problems.slice(0, MAX_PROBLEMS) };
  return { ok: true };
}

/** The write path's check: settings for the element `(key, version)`, before the database sees them. */
export function checkSettings(key: string, version: number, settings: unknown): CheckResult {
  const record = findRecord(key, version);
  if (!record) return { ok: false, problems: [{ path: '', code: 'unknown_element' }] };
  return checkRecordSettings(record, settings);
}
