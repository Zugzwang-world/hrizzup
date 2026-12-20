/**
 * Settings for the envelope's tests (design, T8 and T27): each is plain JSON the database can be asked about,
 * and each says whether `identity._settings_ok` accepts it. The code's `envelopeOk` must agree on every one, with
 * one deliberate exception, `EXPONENT_SETTINGS`.
 */

export type EnvelopeSample = {
  readonly name: string;
  readonly settings: unknown;
  /** What `identity._settings_ok` says. */
  readonly accepted: boolean;
};

/** `jsonb` text of `{"slots": {"s": ""}, "tokens": {}}`: the bytes around the one string `sized` builds. */
const SIZED_OVERHEAD = 34;

/** Settings of exactly `bytes` as `jsonb` text (as `pg_temp.sized()` builds them in the database tests). */
export function sizedSettings(bytes: number): { tokens: object; slots: { s: string } } {
  return { tokens: {}, slots: { s: 'x'.repeat(bytes - SIZED_OVERHEAD) } };
}

const withToken = (name: string, value: unknown): unknown => ({
  tokens: { [name]: value },
  slots: {},
});
const withSlot = (name: string, value: unknown): unknown => ({
  tokens: {},
  slots: { [name]: value },
});
const manyTokens = (n: number): unknown => ({
  tokens: Object.fromEntries(Array.from({ length: n }, (_, i) => [`--ik-t${i + 1}`, '1'])),
  slots: {},
});
const manySlots = (n: number): unknown => ({
  tokens: {},
  slots: Object.fromEntries(Array.from({ length: n }, (_, i) => [`s${i + 1}`, i + 1])),
});

const sample = (name: string, settings: unknown, accepted: boolean): EnvelopeSample => ({
  name,
  settings,
  accepted,
});

export const ENVELOPE_SAMPLES: readonly EnvelopeSample[] = [
  sample('empty tokens and slots', { tokens: {}, slots: {} }, true),
  sample('no tokens key', { slots: {} }, false),
  sample('no slots key', { tokens: {} }, false),
  sample('an extra key', { tokens: {}, slots: {}, extra: 1 }, false),
  sample('tokens an array', { tokens: [], slots: {} }, false),
  sample('slots an array', { tokens: {}, slots: [] }, false),
  sample('tokens null', { tokens: null, slots: {} }, false),
  sample('an array', [], false),
  sample('null', null, false),
  sample('a string', 'x', false),
  sample('a number', 1, false),
  sample('an empty object', {}, false),
  sample('0 tokens', manyTokens(0), true),
  sample('40 tokens', manyTokens(40), true),
  sample('41 tokens', manyTokens(41), false),
  sample('60 slots', manySlots(60), true),
  sample('61 slots', manySlots(61), false),
  ...[
    '--ik-',
    'ik-a',
    '--ik-A',
    '--ik-a--b',
    '--ik-a-',
    '--ik-a b',
    '-ik-a',
    '--ik-a_b',
    '--ik-'.concat('a'.repeat(44)),
    '',
  ].map((name) => sample(`token name "${name}"`, withToken(name, '1'), false)),
  sample('token name of 48 characters', withToken(`--ik-${'a'.repeat(43)}`, '1'), true),
  sample('token name with hyphen-separated parts', withToken('--ik-a-b-1', '2'), true),
  ...['Slot', '1a', 'a-b', '_a', 'a b', 'a'.repeat(41), ''].map((name) =>
    sample(`slot name "${name}"`, withSlot(name, 1), false),
  ),
  sample('slot name of 40 characters', withSlot('a'.repeat(40), 1), true),
  sample('slot name with an underscore and digits', withSlot('a_b2', [1, 2]), true),
  sample('a slot holding any JSON', withSlot('x', { deep: [1, { a: null }] }), true),
  sample('a slot holding null', withSlot('y', null), true),
  sample('token value of 200 characters', withToken('--ik-x', 'a'.repeat(200)), true),
  sample('token value of 201 characters', withToken('--ik-x', 'a'.repeat(201)), false),
  ...[1, true, null, {}, [], { a: 1 }].map((value) =>
    sample(`token value ${JSON.stringify(value)}`, withToken('--ik-x', value), false),
  ),
  sample('token value empty', withToken('--ik-x', ''), false),
  sample('token value url(x)', withToken('--ik-x', 'url(x)'), false),
  sample('token value with a semicolon', withToken('--ik-x', 'a; b'), false),
  sample('token value with an escape', withToken('--ik-x', '"\\2665"'), false),
  sample('token value open quote', withToken('--ik-x', '"abc'), false),
  sample('token value a colour', withToken('--ik-x', '#fff'), true),
  sample('token value a font stack', withToken('--ik-x', '"Comic Sans MS", cursive'), true),
  sample('token value calc', withToken('--ik-x', 'calc((1px + 2px) * 3)'), true),
  sample('exactly 32,768 bytes', sizedSettings(32_768), true),
  sample('32,769 bytes', sizedSettings(32_769), false),
  sample('32,767 bytes', sizedSettings(32_767), true),
  sample('a slot of multi-byte text under 32 KB', withSlot('t', '日本語'.repeat(1000)), true),
  sample('a slot of multi-byte text over 32 KB', withSlot('t', '日本語'.repeat(4000)), false),
  sample('a slot of emoji at the limit', withSlot('t', '😀'.repeat(8000)), true),
  sample('a slot of emoji over the limit', withSlot('t', '😀'.repeat(8200)), false),
  sample(
    'a slot of control characters (six bytes each)',
    withSlot('t', '\u0001'.repeat(5400)),
    true,
  ),
  sample(
    'a slot of control characters over the limit',
    withSlot('t', '\u0001'.repeat(5500)),
    false,
  ),
];

/**
 * Settings that hold a number written with an exponent, small enough for the database, which accepts them. The
 * code refuses them with `not_json`: its size can't be counted the way Postgres prints it (design, 8.2). The one
 * place the validator is stricter than `_settings_ok`.
 */
export const EXPONENT_SETTINGS: readonly unknown[] = [
  withSlot('n', 1e21),
  withSlot('n', 1e-7),
  withSlot('n', [1, 2, { deep: 1.5e300 }]),
];
