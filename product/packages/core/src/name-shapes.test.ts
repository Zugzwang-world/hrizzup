import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { isLinkShape, isUsernameShape } from './name-shapes.ts';

/**
 * The two shapes against the database's own constraints (design, test T1): the migration's text is read, each
 * constraint's patterns are lifted out of it, and the functions are held to them on 40 names each, valid and not.
 * A pattern changed in the database and not here (or the other way) fails here.
 */

const MIGRATION = readFileSync(
  new URL(
    '../../../../infra/supabase/migrations/20261219194822_identity_accounts.sql',
    import.meta.url,
  ),
  'utf8',
);

type Rule = { matches: boolean; pattern: RegExp };

/** The patterns of `constraint <name> check (…)`: each `column ~ '…'` must match, each `column !~ '…'` must not. */
function rulesOf(constraint: string): Rule[] {
  const found = new RegExp(`constraint ${constraint} check \\((.*)\\),?$`, 'm').exec(MIGRATION);
  if (!found) throw new Error(`The migration has no constraint ${constraint}`);
  const rules = [...(found[1] ?? '').matchAll(/\b\w+ (!?)~ '([^']*)'/g)].map((one) => ({
    matches: one[1] === '',
    pattern: new RegExp(one[2] ?? ''),
  }));
  if (rules.length === 0) throw new Error(`No pattern found in constraint ${constraint}`);
  return rules;
}

/** What the database says of a name: every `~` pattern matches, no `!~` pattern does. */
const databaseSays = (rules: Rule[], text: string) =>
  rules.every((rule) => rule.pattern.test(text) === rule.matches);

const USERNAMES = [
  // fits
  'pim',
  'abc',
  'a1b',
  '1a1',
  'roundabout_radio',
  'elements_250',
  'a_b',
  'a_b_c_d',
  'run_0123abcd4567',
  'a'.repeat(30),
  'a1'.repeat(15),
  'x9y',
  // does not fit
  '',
  'a',
  'ab',
  '123',
  '1_1',
  '999999',
  'a'.repeat(31),
  'a__b',
  '_ab',
  'ab_',
  '__a',
  'Pim',
  'pim!',
  'pim.name',
  'pim-name',
  'pim name',
  ' pim',
  'pim ',
  'pím',
  'пим',
  'a\nb',
  'ab\n',
  'p%20m',
  'a/b',
  `${'a'.repeat(29)}_`,
  `_${'a'.repeat(29)}`,
  '日本語です',
  'a'.repeat(100),
];

const LINKS = [
  // fits
  'a',
  'ab',
  'repairs',
  'my-work',
  'a1',
  'a-b-c',
  'a'.repeat(30),
  'a1-b2-c3',
  'work2',
  'x-1',
  'z9',
  'about-me',
  // does not fit
  '',
  '1',
  '1a',
  '-a',
  'a-',
  'a--b',
  '--',
  'A',
  'Repairs',
  'a'.repeat(31),
  'a_b',
  'a b',
  'a.b',
  ' a',
  'a ',
  'a\nb',
  'a\n',
  'é',
  'aé',
  'a/b',
  'a%20b',
  '日本',
  'a-'.repeat(15),
  'a'.repeat(100),
  '9-a',
  'a---b',
  '_a',
  'a_',
];

describe('isUsernameShape', () => {
  const rules = rulesOf('usernames_shape');

  it('has 40 names to try, and the migration gives it three patterns', () => {
    expect(USERNAMES).toHaveLength(40);
    expect(rules).toHaveLength(3);
  });

  it("agrees with the database's usernames_shape on every one", () => {
    for (const name of USERNAMES) {
      expect(isUsernameShape(name), JSON.stringify(name)).toBe(databaseSays(rules, name));
    }
  });

  it('says yes to some and no to others, so the agreement above proves something', () => {
    const yes = USERNAMES.filter((name) => isUsernameShape(name));
    expect(yes.length).toBeGreaterThanOrEqual(10);
    expect(USERNAMES.length - yes.length).toBeGreaterThanOrEqual(20);
  });

  it('can disagree: a database rule for a different shape would fail the comparison', () => {
    const looser = [{ matches: true, pattern: /^[a-z0-9][a-z0-9_]{1,28}[a-z0-9]$/ }];
    expect(USERNAMES.some((name) => isUsernameShape(name) !== databaseSays(looser, name))).toBe(
      true,
    );
  });
});

describe('isLinkShape', () => {
  const rules = rulesOf('links_slug_shape');

  it('has 40 names to try, and the migration gives it two patterns', () => {
    expect(LINKS).toHaveLength(40);
    expect(rules).toHaveLength(2);
  });

  it("agrees with the database's links_slug_shape on every one", () => {
    for (const slug of LINKS) {
      expect(isLinkShape(slug), JSON.stringify(slug)).toBe(databaseSays(rules, slug));
    }
  });

  it('says yes to some and no to others, so the agreement above proves something', () => {
    const yes = LINKS.filter((slug) => isLinkShape(slug));
    expect(yes.length).toBeGreaterThanOrEqual(10);
    expect(LINKS.length - yes.length).toBeGreaterThanOrEqual(20);
  });

  it('can disagree: a database rule for a different shape would fail the comparison', () => {
    const looser = [{ matches: true, pattern: /^[a-z]([a-z0-9-]{0,28}[a-z0-9])?$/ }];
    expect(LINKS.some((slug) => isLinkShape(slug) !== databaseSays(looser, slug))).toBe(true);
  });
});
