import type { PageFile } from '../pages/types.ts';

/**
 * What the seed asks of the database for one page file, as plain data, so the order can be read and tested without a database
 * (docs/design/pages.md, section 5.3, rule 4). `core.ts` runs the steps in order, inside one transaction.
 *
 * The root link is never in a step that changes it: the database refuses any change to it (`HZI07`), and every page file's root
 * is exactly what `create_account` makes.
 */

/** A link is named by its slug, the root by `null`. */
export type LinkName = string | null;

export type BuildStep =
  /** A link after the root, in file order. */
  | { call: 'add_link'; slug: string; title: string | null; listed: boolean }
  /** An element's first placement: the element is made and placed on the link. */
  | { call: 'add_element'; name: string; link: LinkName }
  /** An element's later placements: the element already made is placed on another link. */
  | { call: 'place_element'; name: string; link: LinkName }
  /** An element the file hides. */
  | { call: 'set_shown'; name: string; shown: false };

/** The steps that build a page whose draft is empty (but for its root link), in the order they run, up to but not including the publish. */
export function buildPlan(file: PageFile): BuildStep[] {
  const steps: BuildStep[] = [];
  for (const link of file.links) {
    if (link.slug !== null) {
      steps.push({ call: 'add_link', slug: link.slug, title: link.title, listed: link.listed });
    }
  }
  const made = new Set<string>();
  for (const link of file.links) {
    for (const name of link.elements) {
      steps.push({ call: made.has(name) ? 'place_element' : 'add_element', name, link: link.slug });
      made.add(name);
    }
  }
  for (const [name, element] of Object.entries(file.elements)) {
    if (element.shown === false) steps.push({ call: 'set_shown', name, shown: false });
  }
  return steps;
}

/** What `identity.draft` answers that the clean-up reads: the elements not yet removed and the links. */
export type DraftView = {
  elements: ReadonlyArray<{ id: string; removed_at: string | null }>;
  links: ReadonlyArray<{ id: string; slug: string | null }>;
};

export type CleanStep =
  | { call: 'remove_element'; id: string }
  | { call: 'remove_link'; id: string };

/**
 * The steps that empty a draft: every element not removed already, then every link but the root. An element removed earlier
 * stays as it is (the next publish deletes it), and the root link is never touched.
 */
export function cleanPlan(draft: DraftView): CleanStep[] {
  return [
    ...draft.elements
      .filter((element) => element.removed_at === null)
      .map((element): CleanStep => ({ call: 'remove_element', id: element.id })),
    ...draft.links
      .filter((link) => link.slug !== null)
      .map((link): CleanStep => ({ call: 'remove_link', id: link.id })),
  ];
}

/** The element keys a visitor sees on a link, in order: the file's list, leaving out each element it hides. */
export function drawnKeys(file: PageFile, link: LinkName): string[] {
  const found = file.links.find((candidate) => candidate.slug === link);
  if (!found) return [];
  return found.elements.flatMap((name) => {
    const element = file.elements[name];
    return element === undefined || element.shown === false ? [] : [element.element];
  });
}
