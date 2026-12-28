import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PublicPageAnswer } from './answer.ts';
import { ACCOUNT_ID, found, madeInStudio, moon } from './forms/fixtures.ts';

/**
 * T32 (docs/design/identity-machine.md, section 13): what `serveText` does, in order (section 11.3, rule 16), with the read and `tagPage` stood in:
 * production answers 404 before any read; capitals are a 308 to the lower-case `.md` address with no read and no tag; an address that can't
 * be a page is tagged with its name (when it has one) and is 404 with no read; a read that fails fails; a held name is tagged with both
 * names and is a 307 to the new name's `.md`; a missing page is tagged and 404 (plain text); and a found page is a 200 of Markdown, tagged,
 * with the page's canonical address and `X-Robots-Tag: noindex` exactly when the page is kept out of search results.
 */

const enabled = vi.fn(() => true);
const read = vi.fn();
const tag = vi.fn(async () => {});
const order: string[] = [];

vi.mock('@/lib/env.ts', () => ({
  identityEnabled: () => enabled(),
  siteOrigin: () => 'https://staging.hrizzup.com',
}));
vi.mock('./page.ts', async (original) => ({
  ...(await original<typeof import('./page.ts')>()),
  readPublicPage: (...args: unknown[]) => {
    order.push('read');
    return read(...args);
  },
}));
vi.mock('./tags.ts', async (original) => ({
  ...(await original<typeof import('./tags.ts')>()),
  tagPage: (...args: unknown[]) => {
    order.push('tag');
    return (tag as (...a: unknown[]) => Promise<void>)(...args);
  },
}));

const { serveText } = await import('./text-route.ts');

beforeEach(() => {
  vi.clearAllMocks();
  order.length = 0;
  enabled.mockReturnValue(true);
});

const NOT_FOUND = 'No page at this address.\n';

async function expectNotFound(response: Response) {
  expect(response.status).toBe(404);
  expect(response.headers.get('Content-Type')).toBe('text/plain; charset=utf-8');
  expect(await response.text()).toBe(NOT_FOUND);
}

describe('production', () => {
  it('is a 404 before anything is read or tagged', async () => {
    enabled.mockReturnValue(false);
    await expectNotFound(await serveText('pim', null));
    await expectNotFound(await serveText('Pim', 'Repairs'));
    expect(read).not.toHaveBeenCalled();
    expect(tag).not.toHaveBeenCalled();
    expect(order).toEqual([]);
  });
});

describe('an address that is not exactly a page’s', () => {
  it('is a 308 to the lower-case `.md` address for capitals, with one Location, no body, no read and no tag', async () => {
    const main = await serveText('PIM', null);
    expect(main.status).toBe(308);
    expect(main.headers.get('Location')).toBe('/pim.md');
    expect(await main.text()).toBe('');
    const view = await serveText('Roundabout_Radio', 'Repairs');
    expect(view.status).toBe(308);
    expect(view.headers.get('Location')).toBe('/roundabout_radio/repairs.md');
    expect([...view.headers.keys()]).toEqual(['location']);
    expect(read).not.toHaveBeenCalled();
    expect(tag).not.toHaveBeenCalled();
  });

  it('is a tagged 404 for a link that can never be one, with no read', async () => {
    await expectNotFound(await serveText('pim', 'Bad_Link'));
    expect(tag).toHaveBeenCalledWith(['identity:name:pim']);
    expect(order).toEqual(['tag']);
    expect(read).not.toHaveBeenCalled();
  });

  it('is a 404 with no tag for a name that fits no shape', async () => {
    await expectNotFound(await serveText('a.b', null));
    await expectNotFound(await serveText('Pim', 'Bad_Link'));
    expect(tag).toHaveBeenNthCalledWith(1, []);
    expect(tag).toHaveBeenNthCalledWith(2, []);
    expect(read).not.toHaveBeenCalled();
  });
});

describe('the read', () => {
  it('is one read of the page for the address, and a read that throws propagates (a 500, never a 404)', async () => {
    read.mockRejectedValue(new Error('the database is busy'));
    await expect(serveText('pim', null)).rejects.toThrow('busy');
    expect(read).toHaveBeenCalledOnce();
    expect(read).toHaveBeenCalledWith('pim', null);
    expect(tag).not.toHaveBeenCalled();
    expect(order).toEqual(['read']);
  });

  it('is a 307 to the new name’s text, with the link, tagged with both names after one read, for a held name', async () => {
    read.mockResolvedValue({ found: false, redirect: { username: 'new_name', link: 'repairs' } });
    const response = await serveText('old_name', 'repairs');
    expect(response.status).toBe(307);
    expect(response.headers.get('Location')).toBe('/new_name/repairs.md');
    expect(await response.text()).toBe('');
    expect(read).toHaveBeenCalledWith('old_name', 'repairs');
    expect(tag).toHaveBeenCalledWith(['identity:name:old_name', 'identity:name:new_name']);
    expect(order).toEqual(['read', 'tag']);
    read.mockResolvedValue({ found: false, redirect: { username: 'new_name', link: null } });
    const main = await serveText('old_name', null);
    expect(main.headers.get('Location')).toBe('/new_name.md');
  });

  it('is a 404 of plain text, tagged with the name, for every reason a page is missing', async () => {
    for (const reason of ['no_name', 'no_link', 'unpublished'] as const) {
      order.length = 0;
      tag.mockClear();
      read.mockResolvedValue({ found: false, reason } satisfies PublicPageAnswer);
      await expectNotFound(await serveText('nobody', null));
      expect(tag).toHaveBeenCalledWith(['identity:name:nobody']);
      expect(order, reason).toEqual(['read', 'tag']);
    }
  });
});

describe('a found page', () => {
  it('is a 200 of Markdown, tagged with the name asked and the account, with the page’s canonical address', async () => {
    read.mockResolvedValue(found({ elements: [moon(1)] }));
    const response = await serveText('pim', null);
    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toBe('text/markdown; charset=utf-8');
    expect(response.headers.get('Link')).toBe('<https://staging.hrizzup.com/pim>; rel="canonical"');
    expect(response.headers.get('X-Robots-Tag')).toBeNull();
    const body = await response.text();
    expect(body.startsWith('# Pim Okonkwo-Reyes\n')).toBe(true);
    expect(body).toContain('- Listed: yes');
    expect(tag).toHaveBeenCalledWith(['identity:name:pim', `identity:acct:${ACCOUNT_ID}`]);
    // Tagged after the read and before the answer: the tags belong to the copy being made.
    expect(order).toEqual(['read', 'tag']);
  });

  it('names the view’s own address as canonical for another view', async () => {
    read.mockResolvedValue(found({ link: { slug: 'repairs', title: 'Repairs', listed: true } }));
    const response = await serveText('pim', 'repairs');
    expect(response.headers.get('Link')).toBe(
      '<https://staging.hrizzup.com/pim/repairs>; rel="canonical"',
    );
    expect(read).toHaveBeenCalledWith('pim', 'repairs');
  });

  it.each([
    ['an unlisted account', { account: { listed: false } }],
    ['an unclaimed one', { account: { claimed: false } }],
    ['an unlisted view', { link: { slug: 'secret', title: null, listed: false } }],
  ] satisfies [string, Parameters<typeof found>[0]][])(
    'adds `X-Robots-Tag: noindex` for %s, and says so in its text',
    async (_name, over: Parameters<typeof found>[0]) => {
      read.mockResolvedValue(found(over));
      const response = await serveText('pim', over?.link ? 'secret' : null);
      expect(response.headers.get('X-Robots-Tag')).toBe('noindex');
      expect(await response.text()).toContain(
        '- Listed: no (keep it out of search results and public lists)',
      );
    },
  );

  it('is the text of a page made in the studio too, with the same tags', async () => {
    read.mockResolvedValue({ studio: madeInStudio('Mali', ACCOUNT_ID) });
    const response = await serveText('mali', null);
    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toBe('text/markdown; charset=utf-8');
    expect(response.headers.get('Link')).toBe(
      '<https://staging.hrizzup.com/mali>; rel="canonical"',
    );
    expect(await response.text()).toMatch(/^# Mali\n/);
    expect(tag).toHaveBeenCalledWith(['identity:name:mali', `identity:acct:${ACCOUNT_ID}`]);
    expect(order).toEqual(['read', 'tag']);
  });

  it('reads nothing of a request: it is given a name and a link only', () => {
    expect(serveText.length).toBe(2);
  });
});
