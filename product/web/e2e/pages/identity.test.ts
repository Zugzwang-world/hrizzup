import { describe, expect, it } from 'vitest';
import { pages, pagesIn } from '../pages.ts';
import { identityChecks, identityPages, isIdentityPage } from './identity.ts';

/**
 * The identity pages for the checks (docs/design/pages.md, section 10, T18): `pages.ts` lists exactly four of them for the Speed check
 * (the standard budget, which nothing moves), the Screen check opens a fifth, and none exists on production until launch.
 */

describe('the identity pages in pages.ts', () => {
  it('are the person page, a view of the business page, a name that is not there and the 250-element page', () => {
    expect(
      identityPages.map((page) => [page.name, page.route, page.path, page.status ?? 200]),
    ).toEqual([
      ['identity-pim', '/[username]', '/pim', 200],
      ['identity-repairs', '/[username]/[link]', '/roundabout_radio/repairs', 200],
      ['identity-nobody', '/[username]', '/nobody', 404],
      ['identity-elements-250', '/[username]', '/elements_250', 200],
    ]);
    for (const page of identityPages) expect(pages).toContain(page);
  });

  it('all keep the standard budget, and are absent on production', () => {
    for (const page of identityPages) {
      expect(page.budget, page.name).toBe('standard');
      expect(page.absentOn, page.name).toEqual(['production']);
    }
    expect(pagesIn('production').filter((page) => page.name.startsWith('identity-'))).toEqual([]);
    expect(pagesIn('staging').filter((page) => page.name.startsWith('identity-'))).toHaveLength(4);
  });

  it('say that only the 250-element page takes no picture', () => {
    expect(
      identityPages.filter((page) => page.screenshot === false).map((page) => page.name),
    ).toEqual(['identity-elements-250']);
  });
});

describe("the Screen check's identity pages", () => {
  it("add the business page's root view, which the Speed check does not measure", () => {
    expect(identityChecks).toEqual([
      { name: 'identity-roundabout-radio', path: '/roundabout_radio' },
    ]);
    expect(pages.map((page) => page.path)).not.toContain('/roundabout_radio');
    expect(
      new Set([...pages.map((page) => page.name), ...identityChecks.map((check) => check.name)])
        .size,
    ).toBe(pages.length + identityChecks.length);
  });

  it("hold every identity page that draws a page to the frame's rules, and the 404 to none of them", () => {
    expect(isIdentityPage('identity-pim')).toBe(true);
    expect(isIdentityPage('identity-repairs')).toBe(true);
    expect(isIdentityPage('identity-elements-250')).toBe(true);
    expect(isIdentityPage('identity-roundabout-radio')).toBe(true);
    expect(isIdentityPage('identity-nobody')).toBe(false);
    expect(isIdentityPage('not-found')).toBe(false);
    expect(isIdentityPage('home')).toBe(false);
  });
});
