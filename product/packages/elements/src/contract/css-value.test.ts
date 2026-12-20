import { describe, expect, it } from 'vitest';
import { cssBalanced, cssValueOk } from './css-value.ts';
import {
  ACCEPTED_CSS_VALUES,
  BALANCED_CASES,
  cssValueEdgeCases,
  REFUSED_CSS_VALUES,
} from './fixtures/index.ts';

/** T7: `cssValueOk` and `cssBalanced` on the database test's accepted and refused tables (fixtures/css-values.ts). */
describe('cssValueOk', () => {
  it.each(REFUSED_CSS_VALUES.map((value) => [JSON.stringify(value), value]))(
    'refuses %s',
    (_name, value) => {
      expect(cssValueOk(value as string)).toBe(false);
    },
  );

  it.each(ACCEPTED_CSS_VALUES.map((value) => [JSON.stringify(value).slice(0, 60), value]))(
    'accepts %s',
    (_name, value) => {
      expect(cssValueOk(value as string)).toBe(true);
    },
  );

  it('counts 200 characters in and 201 out, by characters not bytes', () => {
    expect(cssValueOk('a'.repeat(200))).toBe(true);
    expect(cssValueOk('a'.repeat(201))).toBe(false);
  });

  it('refuses a fetching function with or without a vendor prefix, and spaces before the parenthesis', () => {
    for (const value of ['url(x)', '-webkit-image-set(x)', 'a url  (x)', 'calc(expression(x))']) {
      expect(cssValueOk(value), value).toBe(false);
    }
  });

  it('accepts a word that merely ends in one, as the database does', () => {
    expect(cssValueOk('xurl(y)')).toBe(true);
    expect(cssValueOk('-url(x)')).toBe(true);
    expect(cssValueOk('9src(x)')).toBe(true);
  });

  it('refuses what is not a string', () => {
    expect(cssValueOk(1 as unknown as string)).toBe(false);
    expect(cssValueOk(undefined as unknown as string)).toBe(false);
  });

  it('has generated edge cases for the database test to try', () => {
    expect(cssValueEdgeCases().length).toBeGreaterThan(300);
  });
});

describe('cssBalanced', () => {
  it.each(BALANCED_CASES.map((item) => [JSON.stringify(item.value), item]))(
    'reads %s left to right',
    (_name, item) => {
      const { value, balanced } = item as (typeof BALANCED_CASES)[number];
      expect(cssBalanced(value)).toBe(balanced);
    },
  );
});
