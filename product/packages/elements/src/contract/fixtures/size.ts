/**
 * A corpus of plain JSON values for `jsonbTextBytes` (design, T14 and T26): its answer must equal the database's
 * `octet_length(x::jsonb::text)` for each. Numbers are only ones `JSON.stringify` writes without an exponent.
 */

const u = (...codes: number[]): string => String.fromCodePoint(...codes);

export const SIZE_CORPUS: readonly unknown[] = [
  // Scalars
  null,
  true,
  false,
  0,
  -5,
  7,
  0.000001,
  0.30000000000000004,
  1.5,
  -0.5,
  0.1,
  123456789012,
  1e20,
  123456789012345680000,
  Number.MAX_SAFE_INTEGER,
  // Strings: escapes, control characters, multi-byte characters
  '',
  'a',
  '"',
  '\\',
  '\b',
  '\f',
  '\n',
  '\r',
  '\t',
  u(1),
  u(0x1f),
  u(0x7f),
  '/',
  '\u2028',
  'é',
  '€',
  '日本語',
  '😀',
  '👨‍👩‍👧‍👦',
  `a"b\\c\nd${u(2)}e`,
  'x'.repeat(1000),
  // Containers
  [],
  {},
  [[]],
  [{}],
  [[], {}],
  [1],
  [1, 2],
  [1, 'two', null, true, false],
  { a: 1 },
  { a: 1, b: 2 },
  { '': 1 },
  { é: 'é', 日本: ['😀'] },
  { 'a"b': 'c\\d' },
  { a: { b: { c: [1, { d: [] }] } } },
  { tokens: {}, slots: {} },
  { tokens: { '--ik-bg': '#fff' }, slots: { name: 'Pim', facts: [{ label: 'age', value: '19' }] } },
];
