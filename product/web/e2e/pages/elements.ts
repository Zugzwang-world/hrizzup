import { allRecords } from '@hrizzup/elements';
import type { Page } from '../pages.ts';

/**
 * The library's elements for the checks (docs/design/elements.md, section 14): the sandbox's index and one
 * element's page, in `pages.ts`'s list with their speed budgets, and every element version's page for the
 * Screen check. Every element is checked alone, at every size, in both engines (`elementChecks`), and the
 * Speed check measures exactly the two pages below and no others: the moon's, the heaviest (a behaviour's chunk
 * and text its script fills in), stands for them all. Imports only the `Page` type from `../pages.ts`, never a
 * value, as every file here.
 */

export const elementPages: readonly Page[] = [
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
];

/** The page `pages.ts` already lists for the Speed check: the Screen check opens it from there. */
const LISTED = new Set(elementPages.map((page) => page.path));

/** The address of an element version's page. */
export function elementPath(key: string, version: number): string {
  return `/sandbox/elements/${key}/${version}`;
}

/**
 * True for the pages the Screen check holds to "no console error" as well as to a fit: every element's page, the
 * listed one (`sandbox-element`) and the others (`elementChecks`). The sandbox's index and every page from before
 * the elements are checked as they were.
 */
export const isElementPage = (name: string): boolean =>
  name === 'sandbox-element' || name.startsWith('element-');

/** What the Screen check opens besides `pages.ts`'s list: every element version's page but the one listed. */
export type ElementCheck = { readonly name: string; readonly path: string };

/** `{name: 'element-<category>-<slug>-v<N>', path}` for every version in the registry but the listed one. */
export function elementChecks(): ElementCheck[] {
  return allRecords
    .map((record) => ({
      name: `element-${record.key.replace('/', '-')}-v${record.version}`,
      path: elementPath(record.key, record.version),
    }))
    .filter((check) => !LISTED.has(check.path));
}
