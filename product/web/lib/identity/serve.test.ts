import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { madeInStudio } from './forms/fixtures.ts';
import type { PublicPageAnswer } from './page.ts';

/**
 * What the identity routes do, in order (docs/design/pages.md, section 3.1, rules 5 and 6, and section 7): production answers "not found"
 * before any read; capitals are a 308 with no read and no tag; an address that can't be a page is tagged with its name (when it has one)
 * and is "not found" with no read; a held name is tagged with both names and is a 307; a missing page is tagged and "not found"; a
 * found page is tagged and drawn (every answer's copy lives the one edge life, which `tags.test.ts` holds, so `tagPage` is given tags only); a failed read is never a "not found"; and the metadata reads nothing it need not.
 * Next.js's own `notFound()`, `redirect()` and `permanentRedirect()` throw, as they do, so each is seen as the thing it throws.
 */

class Signal extends Error {
  constructor(
    readonly kind: string,
    readonly target?: string,
  ) {
    super(kind);
  }
}

const enabled = vi.fn(() => true);
const load = vi.fn();
const tag = vi.fn(async () => {});
const order: string[] = [];

vi.mock('next/navigation', () => ({
  notFound: () => {
    order.push('notFound');
    throw new Signal('notFound');
  },
  redirect: (to: string) => {
    order.push('redirect');
    throw new Signal('redirect', to);
  },
  permanentRedirect: (to: string) => {
    order.push('permanentRedirect');
    throw new Signal('permanentRedirect', to);
  },
}));
vi.mock('@/lib/env.ts', () => ({
  identityEnabled: () => enabled(),
  siteOrigin: () => 'https://staging.hrizzup.com',
}));
vi.mock('./page.ts', async (original) => ({
  ...(await original<typeof import('./page.ts')>()),
  loadPublicPage: (...args: unknown[]) => {
    order.push('read');
    return load(...args);
  },
}));
vi.mock('./tags.ts', async (original) => ({
  ...(await original<typeof import('./tags.ts')>()),
  tagPage: (...args: unknown[]) => {
    order.push('tag');
    return (tag as (...a: unknown[]) => Promise<void>)(...args);
  },
}));

const { serveMetadata, servePage } = await import('./serve.tsx');

const ACCOUNT = '019a6b3c-0000-7000-8000-000000000001';
const studioPage = { studio: madeInStudio('Mali', ACCOUNT) };
const found = (
  over: Partial<Extract<PublicPageAnswer, { found: true }>['account']> = {},
): PublicPageAnswer => ({
  found: true,
  account: {
    id: ACCOUNT,
    kind: 'business',
    username: 'roundabout_radio',
    display_name: 'Roundabout Radio Repair',
    listed: true,
    claimed: true,
    created_at: '2026-12-19T09:30:00.5Z',
    ...over,
  },
  page: { theme: null, layout: {} },
  link: { slug: null, title: null, listed: true },
  links: [{ slug: null, title: null }],
  elements: [],
  version: { number: 1, published_at: '2026-12-20T00:00:00.000Z' },
});

/** What `servePage` ends in: a thrown signal's kind and target, or `drawn` when it returns a page. */
async function outcome(username: string, link: string | null) {
  try {
    await servePage(username, link);
    return { kind: 'drawn' };
  } catch (error) {
    if (error instanceof Signal)
      return { kind: error.kind, ...(error.target ? { target: error.target } : {}) };
    throw error;
  }
}

beforeEach(() => {
  vi.clearAllMocks();
  order.length = 0;
  enabled.mockReturnValue(true);
});

describe('the page', () => {
  it('is "not found" on production before anything is read or tagged', async () => {
    enabled.mockReturnValue(false);
    expect(await outcome('pim', null)).toEqual({ kind: 'notFound' });
    expect(await outcome('Pim', 'Repairs')).toEqual({ kind: 'notFound' });
    expect(order).toEqual(['notFound', 'notFound']);
    expect(load).not.toHaveBeenCalled();
    expect(tag).not.toHaveBeenCalled();
  });

  it('sends capitals to the lower-case address (308) with no read and no tag', async () => {
    expect(await outcome('PIM', null)).toEqual({ kind: 'permanentRedirect', target: '/pim' });
    expect(await outcome('Roundabout_Radio', 'Repairs')).toEqual({
      kind: 'permanentRedirect',
      target: '/roundabout_radio/repairs',
    });
    expect(order).toEqual(['permanentRedirect', 'permanentRedirect']);
    expect(load).not.toHaveBeenCalled();
    expect(tag).not.toHaveBeenCalled();
  });

  it('is "not found" for a link that can never be one, tagged with the name for the edge life, with no read', async () => {
    expect(await outcome('pim', 'Bad_Link')).toEqual({ kind: 'notFound' });
    expect(tag).toHaveBeenCalledWith(['identity:name:pim']);
    expect(order).toEqual(['tag', 'notFound']);
    expect(load).not.toHaveBeenCalled();
  });

  it('is "not found" for a name that fits no shape, with no tag, and no read', async () => {
    expect(await outcome('a.b', null)).toEqual({ kind: 'notFound' });
    expect(await outcome('Pim', 'Bad_Link')).toEqual({ kind: 'notFound' });
    expect(tag).toHaveBeenNthCalledWith(1, []);
    expect(tag).toHaveBeenNthCalledWith(2, []);
    expect(load).not.toHaveBeenCalled();
  });

  it('is a 307 to the new name (and link) for a held name, tagged with both names for the edge life, after one read', async () => {
    load.mockResolvedValue({ found: false, redirect: { username: 'new_name', link: 'repairs' } });
    expect(await outcome('old_name', 'repairs')).toEqual({
      kind: 'redirect',
      target: '/new_name/repairs',
    });
    expect(load).toHaveBeenCalledOnce();
    expect(load).toHaveBeenCalledWith('old_name', 'repairs');
    expect(tag).toHaveBeenCalledWith(['identity:name:old_name', 'identity:name:new_name']);
    expect(order).toEqual(['read', 'tag', 'redirect']);
  });

  it('is "not found", tagged with the name for the edge life, for every reason a page is missing', async () => {
    for (const reason of ['no_name', 'no_link', 'unpublished'] as const) {
      order.length = 0;
      tag.mockClear();
      load.mockResolvedValue({ found: false, reason });
      expect(await outcome('nobody', null), reason).toEqual({ kind: 'notFound' });
      expect(tag).toHaveBeenCalledWith(['identity:name:nobody']);
      expect(order, reason).toEqual(['read', 'tag', 'notFound']);
    }
  });

  it('is drawn when found, tagged with its name and account for the edge life, tagged before it is drawn', async () => {
    load.mockResolvedValue(found());
    expect(await outcome('roundabout_radio', null)).toEqual({ kind: 'drawn' });
    expect(tag).toHaveBeenCalledWith([
      'identity:name:roundabout_radio',
      `identity:acct:${ACCOUNT}`,
    ]);
    expect(order).toEqual(['read', 'tag']);
  });

  it('fails when the read fails, and is never a "not found" for it', async () => {
    load.mockRejectedValue(new Error('the database is busy'));
    await expect(servePage('pim', null)).rejects.toThrow('busy');
    expect(order).toEqual(['read']);
    expect(tag).not.toHaveBeenCalled();
  });
});

describe('a page made in the studio', () => {
  it('is tagged with the name and its account, and drawn with its labels', async () => {
    load.mockResolvedValue(studioPage);
    const html = renderToStaticMarkup(await servePage('mali', null));
    expect(html).toContain('<h1');
    expect(html).toContain('"alternateName":"mali"');
    expect(tag).toHaveBeenCalledWith(['identity:name:mali', `identity:acct:${ACCOUNT}`]);
    expect(order).toEqual(['read', 'tag']);
  });

  it('has its name, its own address and its text in the metadata', async () => {
    load.mockResolvedValue(studioPage);
    expect(await serveMetadata('mali', null)).toEqual({
      title: 'Mali',
      description: null,
      alternates: {
        canonical: 'https://staging.hrizzup.com/mali',
        types: { 'text/markdown': 'https://staging.hrizzup.com/mali.md' },
      },
    });
  });
});

describe('the metadata', () => {
  it('reads nothing on production, for a capital, or for an address that can never be a page', async () => {
    enabled.mockReturnValue(false);
    expect(await serveMetadata('pim', null)).toEqual({});
    enabled.mockReturnValue(true);
    expect(await serveMetadata('Pim', null)).toEqual({});
    expect(await serveMetadata('pim', 'Bad_Link')).toEqual({});
    expect(await serveMetadata('a.b', null)).toEqual({});
    expect(load).not.toHaveBeenCalled();
  });

  it('is the title, no description and where the page’s other forms are for a found page, and nothing for any other answer', async () => {
    load.mockResolvedValue(found());
    const alternates = {
      canonical: 'https://staging.hrizzup.com/roundabout_radio',
      types: { 'text/markdown': 'https://staging.hrizzup.com/roundabout_radio.md' },
    };
    expect(await serveMetadata('roundabout_radio', null)).toEqual({
      title: 'Roundabout Radio Repair',
      description: null,
      alternates,
    });
    load.mockResolvedValue(found({ listed: false }));
    expect(await serveMetadata('roundabout_radio', null)).toEqual({
      title: 'Roundabout Radio Repair',
      description: null,
      robots: { index: false },
      alternates,
    });
    load.mockResolvedValue({ found: false, reason: 'no_name' });
    expect(await serveMetadata('nobody', null)).toEqual({});
    load.mockResolvedValue({ found: false, redirect: { username: 'x_y', link: null } });
    expect(await serveMetadata('old_name', null)).toEqual({});
  });

  it('never throws: a failed read is an empty answer, and the page fails for itself', async () => {
    load.mockRejectedValue(new Error('the database is busy'));
    await expect(serveMetadata('pim', null)).resolves.toEqual({});
    expect(order).toEqual(['read']);
  });

  it('draws no tags and never tags the page itself', async () => {
    load.mockResolvedValue(found());
    await serveMetadata('roundabout_radio', null);
    expect(tag).not.toHaveBeenCalled();
  });
});

describe('the structured labels (T40)', () => {
  const LD = /<script type="application\/ld\+json">([^<]*)<\/script>/g;

  /** The page `servePage` returns, drawn to static markup. */
  async function drawn(username: string, link: string | null): Promise<string> {
    return renderToStaticMarkup(await servePage(username, link));
  }

  it('draws one JSON-LD script before the frame for a found page, in the page itself', async () => {
    load.mockResolvedValue(found());
    const html = await drawn('roundabout_radio', null);
    expect([...html.matchAll(LD)]).toHaveLength(1);
    expect(html.indexOf('application/ld+json')).toBeLessThan(html.indexOf('class="hz-page"'));
    const [, text] = [...html.matchAll(LD)][0] as RegExpMatchArray;
    const labels = JSON.parse(text as string) as Record<string, unknown>;
    expect(labels).toMatchObject({
      '@type': 'ProfilePage',
      url: 'https://staging.hrizzup.com/roundabout_radio',
      mainEntity: {
        '@type': 'Organization',
        alternateName: 'roundabout_radio',
        identifier: ACCOUNT,
      },
    });
  });

  it('draws the labels of the view being read, and for an unlisted view too', async () => {
    const answer = found() as Extract<PublicPageAnswer, { found: true }>;
    load.mockResolvedValue({ ...answer, link: { slug: 'secret', title: 'Secret', listed: false } });
    const html = await drawn('roundabout_radio', 'secret');
    const [, text] = [...html.matchAll(LD)][0] as RegExpMatchArray;
    expect(JSON.parse(text as string)).toMatchObject({
      url: 'https://staging.hrizzup.com/roundabout_radio/secret',
    });
  });

  it('draws none for a redirect, a missing page or a bad address: each is a signal, never a page', async () => {
    load.mockResolvedValue({ found: false, redirect: { username: 'new_name', link: null } });
    await expect(servePage('old_name', null)).rejects.toBeInstanceOf(Signal);
    load.mockResolvedValue({ found: false, reason: 'unpublished' });
    await expect(servePage('nobody', null)).rejects.toBeInstanceOf(Signal);
    await expect(servePage('a.b', null)).rejects.toBeInstanceOf(Signal);
    await expect(servePage('Pim', null)).rejects.toBeInstanceOf(Signal);
  });
});
