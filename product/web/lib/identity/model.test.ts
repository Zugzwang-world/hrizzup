import { describe, expect, it } from 'vitest';
import { type PageModel, pageMetadata, pageModel } from './model.ts';
import type { PublicPageAnswer } from './page.ts';

/**
 * What a page's answer comes to (docs/design/pages.md, section 3.1, rule 5, and section 4, rules 5, 6 and 8; T3): the title on the
 * root and on another view, `noindex`, the tags, the redirect's target, and what the frame is given.
 */

const ORIGIN = 'https://staging.hrizzup.com';
const ACCOUNT = '019a6b3c-0000-7000-8000-000000000001';
const ELEMENT = '019a6b3c-0000-7000-8000-0000000000e1';

type Found = Extract<PublicPageAnswer, { found: true }>;

type Over = {
  account?: Partial<Found['account']>;
  link?: Partial<Found['link']>;
  links?: Found['links'];
  elements?: Found['elements'];
};

/** A found page's answer, with made-up content, and what a test overrides. */
function found(over: Over = {}): Found {
  return {
    found: true,
    account: {
      id: ACCOUNT,
      kind: 'business',
      username: 'roundabout_radio',
      display_name: 'Roundabout Radio Repair',
      listed: true,
      claimed: true,
      created_at: '2026-12-19T09:30:00.5Z',
      ...over.account,
    },
    page: { theme: null, layout: {} },
    link: { slug: null, title: null, listed: true, ...over.link },
    links: over.links ?? [
      { slug: null, title: null },
      { slug: 'repairs', title: 'Repairs' },
    ],
    elements: over.elements ?? [
      {
        id: ELEMENT,
        element: 'content/about-me-card',
        version: 1,
        kind: 'for_visitors',
        settings: { name: 'A' },
      },
    ],
    version: { number: 3, published_at: '2026-12-20T05:40:34.19063Z' },
  };
}

const page = (model: PageModel) => {
  if (model.kind !== 'page') throw new Error(`expected a page, got ${model.kind}`);
  return model;
};

describe('a found page', () => {
  it("is titled with the display name on the root view, and the view's title before it on another", () => {
    expect(page(pageModel('roundabout_radio', found())).title).toBe('Roundabout Radio Repair');
    expect(
      page(pageModel('roundabout_radio', found({ link: { slug: 'repairs', title: 'Repairs' } })))
        .title,
    ).toBe('Repairs · Roundabout Radio Repair');
  });

  it('is titled with the slug when the view has no title', () => {
    expect(
      page(pageModel('roundabout_radio', found({ link: { slug: 'repairs', title: null } }))).title,
    ).toBe('repairs · Roundabout Radio Repair');
  });

  it('is kept out of search results when the account is unlisted, unclaimed, or the view is unlisted, and not otherwise', () => {
    expect(page(pageModel('x', found())).noindex).toBe(false);
    expect(page(pageModel('x', found({ account: { listed: false } }))).noindex).toBe(true);
    expect(page(pageModel('x', found({ account: { claimed: false } }))).noindex).toBe(true);
    expect(
      page(pageModel('x', found({ link: { slug: 'repairs', title: 'Repairs', listed: false } })))
        .noindex,
    ).toBe(true);
    expect(
      page(
        pageModel(
          'x',
          found({
            account: { listed: false, claimed: false },
            link: { slug: 'r', title: null, listed: false },
          }),
        ),
      ).noindex,
    ).toBe(true);
  });

  it('is tagged with the name it was asked at and its account, and carries no life of its own', () => {
    const model = page(pageModel('roundabout_radio', found()));
    expect(model.tags).toEqual(['identity:name:roundabout_radio', `identity:acct:${ACCOUNT}`]);
    // Every answer's copy lives the one edge life (`tags.test.ts`), so the model names none.
    expect(model).not.toHaveProperty('life');
  });

  it('makes its metadata: the title, no description, and `noindex` only when it must', () => {
    const open = pageMetadata(page(pageModel('x', found())), ORIGIN);
    expect(open.title).toBe('Roundabout Radio Repair');
    // `null`, not missing: it drops the root layout's own description from this page instead of keeping it.
    expect(open).toHaveProperty('description', null);
    expect(open.robots).toBeUndefined();
    const hidden = pageMetadata(
      page(pageModel('x', found({ account: { listed: false } }))),
      ORIGIN,
    );
    expect(hidden.robots).toEqual({ index: false });
    expect(hidden).toHaveProperty('description', null);
  });

  it('carries the account’s current username and the view’s link, which the page’s other forms are named by (T40)', () => {
    const root = page(pageModel('old_or_asked', found()));
    expect(root.username).toBe('roundabout_radio');
    expect(root.link).toBeNull();
    const view = page(
      pageModel('roundabout_radio', found({ link: { slug: 'repairs', title: 'Repairs' } })),
    );
    expect(view.link).toBe('repairs');
  });

  it('says where the page and its Markdown text are, absolutely, from the origin: for the main view and for another view (T40)', () => {
    const root = pageMetadata(page(pageModel('x', found())), ORIGIN);
    expect(root.alternates).toEqual({
      canonical: 'https://staging.hrizzup.com/roundabout_radio',
      types: { 'text/markdown': 'https://staging.hrizzup.com/roundabout_radio.md' },
    });
    const view = pageMetadata(
      page(pageModel('x', found({ link: { slug: 'repairs', title: 'Repairs' } }))),
      'http://localhost:3000',
    );
    expect(view.alternates).toEqual({
      canonical: 'http://localhost:3000/roundabout_radio/repairs',
      types: { 'text/markdown': 'http://localhost:3000/roundabout_radio/repairs.md' },
    });
    // An unlisted view is still told where its own forms are: they are at its own address.
    const unlisted = pageMetadata(
      page(pageModel('x', found({ link: { slug: 'secret', title: null, listed: false } }))),
      ORIGIN,
    );
    expect(unlisted.robots).toEqual({ index: false });
    expect(unlisted.alternates).toMatchObject({
      canonical: 'https://staging.hrizzup.com/roundabout_radio/secret',
    });
  });

  it('gives the frame the display name, the account, and the views as links: the root labelled with the name, the current one marked', () => {
    const model = page(
      pageModel('roundabout_radio', found({ link: { slug: 'repairs', title: 'Repairs' } })),
    );
    expect(model.displayName).toBe('Roundabout Radio Repair');
    expect(model.account).toBe(ACCOUNT);
    expect(model.views).toEqual([
      { href: '/roundabout_radio', label: 'Roundabout Radio Repair', current: false },
      { href: '/roundabout_radio/repairs', label: 'Repairs', current: true },
    ]);
    const root = page(pageModel('roundabout_radio', found()));
    expect(root.views.map((view) => view.current)).toEqual([true, false]);
  });

  it('labels a view with its slug when it has no title, and marks none when the view being read is unlisted', () => {
    const model = page(
      pageModel(
        'roundabout_radio',
        found({
          link: { slug: 'secret', title: null, listed: false },
          links: [
            { slug: null, title: null },
            { slug: 'repairs', title: null },
          ],
        }),
      ),
    );
    expect(model.views.map((view) => view.label)).toEqual(['Roundabout Radio Repair', 'repairs']);
    expect(model.views.some((view) => view.current)).toBe(false);
  });

  it("gives the renderer each element in the answer's order, its ID as the instance", () => {
    const second = '019a6b3c-0000-7000-8000-0000000000e2';
    const model = page(
      pageModel(
        'x',
        found({
          elements: [
            {
              id: second,
              element: 'widgets/moon-phase',
              version: 1,
              kind: 'for_visitors',
              settings: { title: 'C' },
            },
            {
              id: ELEMENT,
              element: 'content/about-me-card',
              version: 2,
              kind: 'for_visitors',
              settings: {},
            },
          ],
        }),
      ),
    );
    expect(model.elements).toEqual([
      { key: 'widgets/moon-phase', version: 1, settings: { title: 'C' }, instance: second },
      { key: 'content/about-me-card', version: 2, settings: {}, instance: ELEMENT },
    ]);
  });
});

describe('a page that is not there', () => {
  it('is missing for every reason, tagged with the name, for the edge life like every answer', () => {
    for (const reason of ['no_name', 'no_link', 'unpublished'] as const) {
      expect(pageModel('nobody', { found: false, reason }), reason).toEqual({
        kind: 'missing',
        tags: ['identity:name:nobody'],
      });
    }
  });
});

describe('a name a renamed account still holds', () => {
  it("is a redirect to the account's current name, tagged with both names, for the edge life", () => {
    expect(
      pageModel('old_name', { found: false, redirect: { username: 'new_name', link: null } }),
    ).toEqual({
      kind: 'redirect',
      tags: ['identity:name:old_name', 'identity:name:new_name'],
      target: '/new_name',
    });
  });

  it('keeps the link the address named', () => {
    const model = pageModel('old_name', {
      found: false,
      redirect: { username: 'new_name', link: 'repairs' },
    });
    expect(model).toMatchObject({ kind: 'redirect', target: '/new_name/repairs' });
  });
});
