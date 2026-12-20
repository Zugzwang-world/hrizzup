import { allRecords } from '@hrizzup/elements';
import { describe, expect, it } from 'vitest';
import { pages, pagesIn } from '../pages.ts';
import { elementChecks, elementPages, elementPath, isElementPage } from './elements.ts';

/**
 * The library's elements for the checks (docs/design/elements.md, section 14): `pages.ts` lists exactly the
 * index and the moon's page, so the Speed check measures two pages and no more however many elements the
 * library holds; the Screen check opens every other element version's page itself (`elementChecks`), once each.
 */

describe('the elements’ pages in pages.ts', () => {
  it('are the sandbox’s index and the moon’s page, on the standard budget, absent on production', () => {
    expect(elementPages).toEqual([
      {
        route: '/sandbox/elements',
        name: 'sandbox-elements',
        path: '/sandbox/elements',
        budget: 'standard',
        absentOn: ['production'],
      },
      {
        route: '/sandbox/elements/[category]/[slug]/[version]',
        name: 'sandbox-element',
        path: '/sandbox/elements/widgets/moon-phase/1',
        budget: 'standard',
        absentOn: ['production'],
      },
    ]);
    for (const page of elementPages) expect(pages).toContain(page);
    expect(pages.filter((page) => page.route.startsWith('/sandbox/elements'))).toEqual([
      ...elementPages,
    ]);
  });

  it('exist everywhere but production', () => {
    expect(
      pagesIn('production').filter((page) => page.route.startsWith('/sandbox/elements')),
    ).toEqual([]);
    expect(
      pagesIn('staging').filter((page) => page.route.startsWith('/sandbox/elements')),
    ).toHaveLength(2);
  });

  it('name a page for a version the registry holds', () => {
    const moon = allRecords.find(
      (record) => elementPath(record.key, record.version) === elementPages[1]?.path,
    );
    expect(moon?.key).toBe('widgets/moon-phase');
  });
});

describe('the Screen check’s element pages', () => {
  it('are every element version’s page but the one pages.ts lists, once each', () => {
    const checks = elementChecks();
    const listed = new Set(elementPages.map((page) => page.path));
    const expected = allRecords
      .map((record) => elementPath(record.key, record.version))
      .filter((path) => !listed.has(path));
    expect(checks.map((check) => check.path)).toEqual(expected);
    expect(checks).toHaveLength(allRecords.length - 1);
  });

  it('are named element-<category>-<slug>-v<N>, and no name is used twice, in either list', () => {
    const checks = elementChecks();
    for (const check of checks) expect(check.name).toMatch(/^element-[a-z0-9-]+-v[1-9][0-9]*$/);
    expect(checks.map((check) => check.name)).toContain('element-content-about-me-card-v1');
    const names = [...pages.map((page) => page.name), ...checks.map((check) => check.name)];
    expect(new Set(names).size).toBe(names.length);
  });
});

describe('the pages held to no console error in the Screen check', () => {
  it('are every element version’s page, the listed one included, and no other page', () => {
    const named = [
      ...pages.map((page) => page.name),
      ...elementChecks().map((check) => check.name),
    ];
    const held = named.filter(isElementPage);
    expect(held).toHaveLength(allRecords.length);
    expect(held).toContain('sandbox-element');
    expect(held).not.toContain('sandbox-elements');
    expect(held).not.toContain('home');
  });
});
