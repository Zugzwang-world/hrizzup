import { pageAddress } from './addresses.ts';
import { type FoundPage, formElements, SAME_AS_MAX } from './elements.ts';
import { threeDecimals } from './time.ts';

/**
 * A page's structured labels (docs/design/identity-machine.md, section 6 and 11.3, rule 14): schema.org's `ProfilePage`, written as
 * JSON-LD in the page's own HTML. Exactly the keys below, in this order, and nothing else: no description (the account has no words of
 * its own yet) and no image (no account image until uploads).
 */

/** What the page's `<script type="application/ld+json">` holds, before it is written as text. */
export type ProfileJsonLd = {
  '@context': 'https://schema.org';
  '@type': 'ProfilePage';
  url: string;
  dateCreated: string;
  dateModified: string;
  mainEntity: {
    '@type': 'Person' | 'Organization';
    name: string;
    alternateName: string;
    identifier: string;
    url: string;
    sameAs?: string[];
  };
};

/**
 * The labels of one view of a found page. `mainEntity` is a `Person` for a person and an `Organization` for a business or an
 * organisation (`LocalBusiness` waits for an element with a structured address and opening hours). `sameAs` is the addresses of the
 * `profile_link` slots in every element the view draws, each once, in the owner's order, the first `SAME_AS_MAX` of them, and left
 * out when there are none.
 */
export function profileJsonLd(answer: FoundPage, origin: string): ProfileJsonLd {
  const { account, link } = answer;
  const { elements } = formElements(answer.elements, { cap: false });
  const sameAs: string[] = [];
  for (const element of elements) {
    for (const one of element.links) {
      if (one.profile && !sameAs.includes(one.href) && sameAs.length < SAME_AS_MAX) {
        sameAs.push(one.href);
      }
    }
  }
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: pageAddress(origin, account.username, link.slug),
    dateCreated: threeDecimals(account.created_at),
    dateModified: threeDecimals(answer.version.published_at),
    mainEntity: {
      '@type': account.kind === 'person' ? 'Person' : 'Organization',
      name: account.display_name,
      alternateName: account.username,
      identifier: account.id,
      url: pageAddress(origin, account.username, null),
      ...(sameAs.length > 0 ? { sameAs } : {}),
    },
  };
}

/**
 * The labels as the text of the script element: JSON, with every `<`, `>` and `&` and the two line separators written as `\uXXXX`
 * escapes. They can only stand inside strings (the keys are ASCII letters and `@`), so the text is still the same JSON, and nothing a
 * person wrote can end the script element or open a comment inside it.
 */
export function jsonLdText(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}
