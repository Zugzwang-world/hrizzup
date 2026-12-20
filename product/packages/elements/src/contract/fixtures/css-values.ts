/**
 * The shared tables of token values (design, T7 and T24): what `identity._css_value_ok` accepts and refuses, as
 * `infra/supabase/tests/identity_elements.test.sql` states them ("The settings envelope"), copied here so the code
 * and the database are held to the same list. `infra/supabase/tests/identity/element_records.test.ts` asks the
 * database about every value below and about the generated edge cases.
 */

/** Every unsafe value the database test refuses. */
export const REFUSED_CSS_VALUES: readonly string[] = [
  'url(x)',
  'URL(x)',
  'url (x)',
  'image-set(x)',
  '-webkit-image-set(x)',
  'cross-fade(x)',
  'element(#a)',
  'paint(x)',
  'src(x)',
  'expression(x)',
  'a; b',
  'a } b',
  'a { b',
  '<b>',
  'a > b',
  'a\\b',
  '/* c */',
  'a // b',
  'a:b',
  'a !important',
  '@import',
  '"abc',
  "'abc",
  'rgb(1 2 3',
  'a)b(',
  '"\\2665"',
  '"> "',
  'calc(1px',
  ')',
  '',
  'a\nb',
  'caf\u00e9',
  'a'.repeat(201),
];

/** Each value a library token really holds that the database accepts (a colour, a stack, clamp, calc, a gradient, a time, a length, a choice's name). */
export const ACCEPTED_CSS_VALUES: readonly string[] = [
  'rgb(1 2 3 / 50%)',
  '"Comic Sans MS", cursive',
  'clamp(1rem, 2vw, 3rem)',
  'calc((1px + 2px) * 3)',
  '"a(b"',
  'var(--ik-accent)',
  'linear-gradient(90deg, #fff 0%, #000 100%)',
  '0.3s',
  '-2px',
  'heart',
  "'Fira Code', monospace",
  '"a)b"',
  'a'.repeat(200),
];

/** Values for `_css_balanced`, with what the database says of each. */
export const BALANCED_CASES: readonly { readonly value: string; readonly balanced: boolean }[] = [
  { value: '"a(b"', balanced: true },
  { value: 'a(b)', balanced: true },
  { value: '(a(b)c)', balanced: true },
  { value: '"a', balanced: false },
  { value: 'a)', balanced: false },
  { value: '(a', balanced: false },
  { value: ')(', balanced: false },
  { value: "'a\"b'", balanced: true },
  { value: '"a\'b"', balanced: true },
  { value: 'a"b', balanced: false },
];

/**
 * Edge cases made, not listed: each fetching function with and without a vendor prefix and with spaces before
 * the parenthesis, in places where a boundary does and doesn't stand before it.
 */
export function cssValueEdgeCases(): string[] {
  const functions = [
    'url',
    'image',
    'image-set',
    'cross-fade',
    'element',
    'paint',
    'src',
    'expression',
  ];
  const prefixes = ['', '-webkit-', '-moz-', '-o-', '-x1-'];
  const cases = new Set<string>();
  for (const name of functions) {
    for (const prefix of prefixes) {
      for (const space of ['', ' ', '  ']) {
        const call = `${prefix}${name}${space}(x)`;
        cases.add(call);
        cases.add(call.toUpperCase());
        cases.add(`a ${call}`);
        cases.add(`calc(${call})`);
        cases.add(`x${call}`);
        cases.add(`9${call}`);
        cases.add(`-${call}`);
        cases.add(`a,${call}`);
        cases.add(`"${name}(" ${call}`);
        cases.add(`"${call}"`);
      }
    }
  }
  // A quote or parenthesis that does and doesn't close, around the strings that may hold the other kind.
  for (const value of [
    '"(',
    '")',
    '("',
    '(")"',
    '("(")',
    "('\"')",
    '"\'"',
    '"\'',
    "'\"'",
    '((()))',
    '(()',
    '())',
  ]) {
    cases.add(value);
  }
  return [...cases];
}
