import type { identity } from '@hrizzup/api';
import type { DirectoryAnswer } from '../answer.ts';
import { pageAddress, textAddress } from './addresses.ts';
import { directoryCursor } from './cursor.ts';
import { type FoundPage, formElements, noindexOf } from './elements.ts';
import { threeDecimals } from './time.ts';

/**
 * The API's answers for a page and for the list (docs/design/identity-machine.md, section 11.3, rule 15): `identity.pages.get` and
 * `identity.pages.list`, built field by field from what the database answered, so a field the database adds later reaches no
 * caller until a field here names it. Pure.
 */

/** A found page as the API answers it: a view, the listed views, what its elements say, and the cap's count. */
export function pageReadOf(answer: FoundPage, origin: string): identity.PageRead {
  const { account, link } = answer;
  const { elements, omitted } = formElements(answer.elements, { cap: true });
  const view = (slug: string | null) => ({
    address: pageAddress(origin, account.username, slug),
    text: textAddress(origin, account.username, slug),
  });
  return {
    account: {
      id: account.id,
      kind: account.kind as identity.AccountKind,
      username: account.username,
      displayName: account.display_name,
      listed: account.listed,
      claimed: account.claimed,
      createdAt: threeDecimals(account.created_at),
    },
    view: { link: link.slug, title: link.title, listed: link.listed, ...view(link.slug) },
    views: answer.links.map((one) => ({ link: one.slug, title: one.title, ...view(one.slug) })),
    elements,
    omitted,
    version: {
      number: answer.version.number,
      publishedAt: threeDecimals(answer.version.published_at),
    },
    noindex: noindexOf(answer),
  };
}

/** The list's answer: every row as a page's name, kind, last publish and addresses, and the cursor for the next page. */
export function pageListOf(answer: DirectoryAnswer, origin: string): identity.PageList {
  return {
    pages: answer.accounts.map((row) => ({
      username: row.username,
      displayName: row.display_name,
      kind: row.kind as identity.AccountKind,
      publishedAt: threeDecimals(row.published_at),
      address: pageAddress(origin, row.username, null),
      text: textAddress(origin, row.username, null),
    })),
    next: answer.next === null ? null : directoryCursor(answer.next),
  };
}
