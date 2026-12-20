import type { ElementInput } from '@hrizzup/elements/render';
import type { Metadata } from 'next';
import type { PublicPageAnswer } from './page.ts';
import { acctTag, MISSING_LIFE_SECONDS, nameTag, PAGE_LIFE_SECONDS } from './tags.ts';

/**
 * What a page's answer comes to (docs/design/pages.md, section 3.1, rule 5, and section 4): which of three things the address is,
 * the tags and the life its copies carry, and, for a found page, everything the frame draws. Pure: it reads nothing and draws nothing,
 * so `model.test.ts` holds every rule in it, and the route only does what it says.
 *
 * - **page:** a found page. Tagged with the name it was asked at and its account, for an hour.
 * - **redirect:** a name a renamed account still holds. Tagged with both names, for a minute, so a rename clears the old name's
 *   redirect and the new name's page.
 * - **missing:** `no_name`, `no_link` and `unpublished` alike, so a visitor can't tell an unpublished page from one that was
 *   never made (section 13, change 3). Tagged with the name, for a minute, so publishing clears it.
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
      readonly life: typeof PAGE_LIFE_SECONDS;
      /** The `<title>`, before the site's template adds "· Hrizzup". */
      readonly title: string;
      /** Whether search engines are asked to keep the page out of their results. */
      readonly noindex: boolean;
      readonly displayName: string;
      readonly account: string;
      /** The listed views, in order; the frame draws them only when there are two or more. */
      readonly views: readonly View[];
      /** What the renderer is given, in the owner's order. */
      readonly elements: readonly ElementInput[];
    }
  | {
      readonly kind: 'redirect';
      readonly tags: readonly string[];
      readonly life: typeof MISSING_LIFE_SECONDS;
      /** Where the 307 goes: the account's current name, and the link when the address named one. */
      readonly target: string;
    }
  | {
      readonly kind: 'missing';
      readonly tags: readonly string[];
      readonly life: typeof MISSING_LIFE_SECONDS;
    };

/** What a page's answer comes to, for the name it was asked at. */
export function pageModel(name: string, answer: PublicPageAnswer): PageModel {
  if (!answer.found) {
    if ('redirect' in answer) {
      const { username, link } = answer.redirect;
      return {
        kind: 'redirect',
        tags: [nameTag(name), nameTag(username)],
        life: MISSING_LIFE_SECONDS,
        target: link ? `/${username}/${link}` : `/${username}`,
      };
    }
    return { kind: 'missing', tags: [nameTag(name)], life: MISSING_LIFE_SECONDS };
  }
  const { account, link } = answer;
  const root = link.slug === null;
  const base = `/${account.username}`;
  return {
    kind: 'page',
    tags: [nameTag(name), acctTag(account.id)],
    life: PAGE_LIFE_SECONDS,
    title: root ? account.display_name : `${link.title ?? link.slug} · ${account.display_name}`,
    noindex: !account.listed || !account.claimed || !link.listed,
    displayName: account.display_name,
    account: account.id,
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
 * summary from this page, so a person's page isn't described as Hrizzup; P1.5's structured labels may give it the account's own
 * words), and `noindex` for an unlisted account, an unclaimed one or an unlisted link (data model, section 8).
 */
export function pageMetadata(model: Extract<PageModel, { kind: 'page' }>): Metadata {
  return {
    title: model.title,
    description: null,
    ...(model.noindex ? { robots: { index: false } } : {}),
  };
}
