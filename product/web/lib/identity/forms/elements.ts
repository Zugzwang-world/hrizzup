import type { identity } from '@hrizzup/api';
import { findRecord, linksOf, resolveSettings, wordsOf } from '@hrizzup/elements';
import type { PublicElement, PublicPageAnswer } from '../answer.ts';

/**
 * What a page's elements say, for every form of it (docs/design/identity-machine.md, section 11.3, rule 10): each element's words
 * and addresses, from the element's own record and the settings the renderer checks again, in the owner's order, up to the size
 * cap. The text version, the API's answers and the structured labels all read the page through here, so none can say what
 * another doesn't.
 */

/** The most words and addresses one view's forms hold, in UTF-8 bytes (256 KiB): what an agent's fetcher keeps. */
export const FORM_MAX_BYTES = 262144;

/** The most profile links the structured labels' `sameAs` holds. */
export const SAME_AS_MAX = 50;

/** A found page's answer. */
export type FoundPage = Extract<PublicPageAnswer, { found: true }>;

/** Whether search engines are asked to keep a page out of their results: an unlisted account, an unclaimed one or an unlisted view. */
export function noindexOf(answer: FoundPage): boolean {
  return !answer.account.listed || !answer.account.claimed || !answer.link.listed;
}

const encoder = new TextEncoder();
const bytesOf = (text: string): number => encoder.encode(text).length;

/**
 * The elements of a view as its forms read them, and how many the size cap left out.
 *
 * - An element whose `(key, version)` the code doesn't have, and one whose settings `resolveSettings` refuses, are left out, as the
 *   renderer leaves them out (pages.md, section 4, rule 5). They are never counted in `omitted`: the page never showed them.
 * - Every other element is read in order, the divider (no words, no addresses) included, so the forms list exactly the elements the
 *   page draws. With `cap: true` the elements are taken while the running total of their words joined by `\n`, plus their addresses
 *   joined by `\n`, stays within `FORM_MAX_BYTES`; the first that would pass it, and every one after it, are `omitted`. `cap: false`
 *   takes them all.
 */
export function formElements(
  elements: readonly PublicElement[],
  { cap }: { readonly cap: boolean },
): { elements: identity.FormElement[]; omitted: number } {
  const taken: identity.FormElement[] = [];
  let omitted = 0;
  let total = 0;
  let full = false;
  for (const element of elements) {
    const record = findRecord(element.element, element.version);
    if (!record) continue;
    const resolved = resolveSettings(record, element.settings);
    if (!resolved.ok) continue;
    if (full) {
      omitted++;
      continue;
    }
    const words = wordsOf(record, resolved.slots);
    const links = linksOf(record, resolved.slots);
    if (cap) {
      const size = bytesOf(words.join('\n')) + bytesOf(links.map((link) => link.href).join('\n'));
      if (total + size > FORM_MAX_BYTES) {
        full = true;
        omitted++;
        continue;
      }
      total += size;
    }
    taken.push({
      id: element.id,
      element: element.element,
      version: element.version,
      name: record.name,
      words,
      links,
    });
  }
  return { elements: taken, omitted };
}
