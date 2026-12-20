import type { ElementInput } from '@hrizzup/elements/render';
import type { Metadata } from 'next';
import { pageAddress, textAddress } from './forms/addresses.ts';
import { noindexOf } from './forms/elements.ts';
import type { PublicPageAnswer } from './page.ts';
import { acctTag, nameTag } from './tags.ts';

/**
 * What a page's answer comes to (docs/design/pages.md, section 3.1, rule 5, and section 4): which of three things the address is,
 * the tags its copies carry (every answer's copy lives the same edge life, `PAGE_LIFE_SECONDS`), and, for a found page, everything
 * the frame draws. Pure: it reads nothing and draws nothing, so `model.test.ts` holds every rule in it, and the route only does
 * what it says.
 *
 * - **page:** a found page. Tagged with the name it was asked at and its account.
 * - **redirect:** a name a renamed account still holds. Tagged with both names, so a rename clears the old name's
 *   redirect and the new name's page.
 * - **missing:** `no_name`, `no_link` and `unpublished` alike, so a visitor can't tell an unpublished page from one that was
 *   never made (section 13, change 3). Tagged with the name, so publishing clears it.
 */

/** One view of a page, as the frame lists it. */
export type View = {
  /** `/<username>` for the root view, `/<username>/<slug>` for any other. */
  readonly href: string;
  /** The display name for the root view; the link's title, else its slug, for any other. */
  readonly label: string;
  /** Whether this is the view being drawn. */
  readonly current: boolean;
};

export type PageModel =
  | {
      readonly kind: 'page';
      readonly tags: readonly string[];
      /** The `<title>`, before the site's template adds "· Hrizzup". */
      readonly title: string;
      /** Whether search engines are asked to keep the page out of their results. */
      readonly noindex: boolean;
      readonly displayName: string;
      readonly account: string;
      /** The account's current username, which the page's own address and its Markdown text are written with. */
      readonly username: string;
      /** The view's link, `null` for the main view. */
      readonly link: string | null;
      /** The listed views, in order; the frame draws them only when there are two or more. */
      readonly views: readonly View[];
      /** What the renderer is given, in the owner's order. */
      readonly elements: readonly ElementInput[];
    }
  | {
      readonly kind: 'redirect';
      readonly tags: readonly string[];
      /** Where the 307 goes: the account's current name, and the link when the address named one. */
      readonly target: string;
    }
  | {
      readonly kind: 'missing';
      readonly tags: readonly string[];
    };

/** What a page's answer comes to, for the name it was asked at. */
export function pageModel(name: string, answer: PublicPageAnswer): PageModel {
  if (!answer.found) {
    if ('redirect' in answer) {
      const { username, link } = answer.redirect;
      return {
        kind: 'redirect',
        tags: [nameTag(name), nameTag(username)],
        target: link ? `/${username}/${link}` : `/${username}`,
      };
    }
    return { kind: 'missing', tags: [nameTag(name)] };
  }
  const { account, link } = answer;
  const root = link.slug === null;
  const base = `/${account.username}`;
  return {
    kind: 'page',
    tags: [nameTag(name), acctTag(account.id)],
    title: root ? account.display_name : `${link.title ?? link.slug} · ${account.display_name}`,
    noindex: noindexOf(answer),
    displayName: account.display_name,
    account: account.id,
    username: account.username,
    link: link.slug,
    // The root link has no title (the database refuses to give it one), so it is labelled with the account's name.
    views: answer.links.map((view) => ({
      href: view.slug === null ? base : `${base}/${view.slug}`,
      label: view.slug === null ? account.display_name : (view.title ?? view.slug),
      current: view.slug === link.slug,
    })),
    elements: answer.elements.map((element) => ({
      key: element.element,
      version: element.version,
      settings: element.settings,
      instance: element.id,
    })),
  };
}

/**
 * A found page's metadata: the title (the root layout's template adds "· Hrizzup"), no `description` (`null` drops the site's own
 * summary from this page, so a person's page isn't described as Hrizzup; the account has no words of its own yet, open question 6
 * of docs/design/identity-machine.md), `noindex` for an unlisted account, an unclaimed one or an unlisted link (data model,
 * section 8), and where the page's other forms are (P1.5): its own canonical address, and its Markdown text as the
 * `<link rel="alternate" type="text/markdown">` that agents following llmstxt.org's convention look for. Both are absolute, from
 * `origin` (`siteOrigin()`), never from the request.
 */
export function pageMetadata(
  model: Extract<PageModel, { kind: 'page' }>,
  origin: string,
): Metadata {
  return {
    title: model.title,
    description: null,
    ...(model.noindex ? { robots: { index: false } } : {}),
    alternates: {
      canonical: pageAddress(origin, model.username, model.link),
      types: { 'text/markdown': textAddress(origin, model.username, model.link) },
    },
  };
}
