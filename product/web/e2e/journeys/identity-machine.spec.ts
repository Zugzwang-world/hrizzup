import { randomUUID } from 'node:crypto';
import { findRecord, resolveSettings, wordsOf } from '@hrizzup/elements';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { pageFiles } from '../../scripts/pages/index.ts';
import type { PageElement, PageFile } from '../../scripts/pages/types.ts';
import { describeApiOnly, expect, test } from '../support/api-only.ts';
import { fetchThrough, quiet } from '../support/quiet-request.ts';
import { signedOutState } from '../support/states.ts';
import type { Engine } from '../support/test-accounts.ts';

/**
 * Journey: an agent reads a page, through MCP and through its text version (docs/design/identity-machine.md, section 13, T43; P1.5's
 * done-test). On every pull request's preview, against the sample pages the seed put on staging (`scripts/pages/`), which every
 * preview reads, with no sign-in and no key:
 *
 * 1. **MCP:** a keyless client (the official SDK client, as Claude Code, Codex and Cursor speak it) lists `identity_pages_get` and
 *    `identity_pages_list`. `pim` is read by name: its account, then its eight elements in the page file's order, each with the
 *    words `wordsOf` finds in its settings (the lace ribbon has none). `roundabout_radio`'s `repairs` view is its own. The list is
 *    paged to the end (at most 10 pages) and holds the two listed pages, never `elements_250` (unlisted) or a run's own account.
 *    `elements_250`, read by name, asks for no indexing.
 * 2. **The text version, over plain HTTP** (a signed-out request, the preview's bypass only): `/pim.md` and `/pim/text` are the same
 *    Markdown, with the about card's words in a fenced block; `/roundabout_radio/repairs.md` is the view; `/elements_250.md` says it
 *    is not listed; `/nobody.md` (a reserved name) is the site's own 404, and a username-shaped name with no page is the text route's
 *    own (`text/plain`, "No page at this address."); `/Pim.md` is one 308 to `/pim.md`. (The `X-Robots-Tag` is T32's to prove: a
 *    preview adds `noindex` to everything.)
 * 3. **The page's HTML** names its text version (`<link rel="alternate" type="text/markdown">`) and holds one JSON-LD profile: a
 *    `Person` for `pim`, with the account's own ID from MCP; an `Organization` for `roundabout_radio`.
 *
 * Only reads, over HTTP, so it is `@api-only` and runs once, in Chromium. It is skipped on production, where identity doesn't exist
 * until launch, and on staging, whose firewall lets only browsers connect (the checks run this on previews, as T19's is).
 */

const environment = () => process.env.SCREEN_CHECK_ENVIRONMENT;

type Body = Record<string, unknown>;
const fieldsOf = (value: unknown): Body =>
  value !== null && typeof value === 'object' ? (value as Body) : {};
const listOf = (value: unknown): Body[] => (Array.isArray(value) ? value.map(fieldsOf) : []);

/** What a sample page file says an element's words are: `wordsOf` the settings the file gives it. */
function wordsOfFile(element: PageElement): string[] {
  const record = findRecord(element.element, element.version);
  if (!record) throw new Error(`${element.element} is not in the library`);
  const resolved = resolveSettings(record, element.settings);
  if (!resolved.ok)
    throw new Error(`${element.element}'s settings from the page file don't resolve`);
  return wordsOf(record, resolved.slots);
}

/** The page file's elements of one view, in order, those the file shows. */
function shownOn(file: PageFile, slug: string | null): PageElement[] {
  const link = file.links.find((one) => one.slug === slug);
  if (!link) throw new Error(`${file.username} has no view ${slug}`);
  return link.elements
    .map((name) => file.elements[name])
    .filter((element): element is PageElement => element !== undefined && element.shown !== false);
}

const fileOf = (username: string): PageFile => {
  const file = pageFiles.find((one) => one.username === username);
  if (!file) throw new Error(`There is no page file for ${username}`);
  return file;
};

/** The fenced blocks of a text version, each with the lines inside it (the fence the Markdown wrote may be longer than three). */
function fencedBlocks(markdown: string): string[] {
  return [...markdown.matchAll(/^(`{3,})text\n([\s\S]*?)\n\1$/gm)].map((one) => one[2] ?? '');
}

/** The value of an attribute in one element's markup, or undefined. */
function attributeOf(markup: string, name: string): string | undefined {
  return new RegExp(`\\s${name}\\s*=\\s*"([^"]*)"`, 'i').exec(markup)?.[1];
}

/** Every parsed `application/ld+json` block of a page's HTML. */
function jsonLdOf(html: string): unknown[] {
  return [
    ...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi),
  ].map((one) => JSON.parse(one[1] ?? 'null'));
}

/** The addresses of a page's `<link rel="alternate" type="text/markdown">`. */
function markdownAlternates(html: string): string[] {
  const found: string[] = [];
  for (const markup of html.match(/<link\s[^>]*>/gi) ?? []) {
    if (attributeOf(markup, 'rel')?.toLowerCase() !== 'alternate') continue;
    if (attributeOf(markup, 'type')?.toLowerCase() !== 'text/markdown') continue;
    const href = attributeOf(markup, 'href');
    if (href !== undefined) found.push(href);
  }
  return found;
}

describeApiOnly('the identity machine forms', () => {
  test.skip(
    () => environment() === 'production',
    "Identity doesn't exist on production until launch",
  );
  test.skip(
    () => environment() === 'staging',
    'The checks connect on previews, which have their own address',
  );

  test('an agent reads a page through MCP and through its text version, and the page names both', async ({
    playwright,
    baseURL,
    browserName,
  }) => {
    test.setTimeout(120_000);
    const engine = browserName as Engine;
    const visitor = await playwright.request.newContext({
      ...(baseURL ? { baseURL } : {}),
      storageState: signedOutState(engine),
    });
    const clients: Client[] = [];
    try {
      const client = new Client({ name: `hrizzup-journey-${engine}`, version: '1.0.0' });
      await client.connect(
        new StreamableHTTPClientTransport(new URL(`${baseURL ?? ''}/api/v1/mcp`), {
          fetch: fetchThrough(visitor),
        }),
      );
      clients.push(client);
      const get = async (args: Record<string, unknown>) => {
        const answer = await client.callTool({ name: 'identity_pages_get', arguments: args });
        expect(answer.isError, JSON.stringify(answer.content)).toBeFalsy();
        return fieldsOf(answer.structuredContent);
      };

      // 1. MCP: the two tools, with no key.
      const names = (await client.listTools()).tools.map((tool) => tool.name);
      expect(names, 'a keyless client lists both page tools').toEqual(
        expect.arrayContaining(['identity_pages_get', 'identity_pages_list']),
      );
      expect(client.getInstructions() ?? '', 'the instructions name the page reads').toContain(
        'identity_pages_get',
      );

      // `pim`: who, then eight elements in the page file's order, each with its own words.
      const pim = fileOf('pim');
      const read = await get({ username: 'pim' });
      const account = fieldsOf(read.account);
      expect(account.username).toBe('pim');
      expect(account.displayName).toBe(pim.displayName);
      expect(account.kind).toBe(pim.kind);
      expect(account.listed).toBe(true);
      expect(read.noindex, '/pim is listed and claimed, so it asks for indexing').toBe(false);
      expect(read.omitted).toBe(0);
      const expected = shownOn(pim, null);
      expect(expected).toHaveLength(8);
      const elements = listOf(read.elements);
      expect(
        elements.map((one) => one.element),
        "the elements, in the page file's order",
      ).toEqual(expected.map((one) => one.element));
      elements.forEach((one, at) => {
        expect(one.words, `${String(one.element)}'s words`).toEqual(
          wordsOfFile(expected[at] as PageElement),
        );
      });
      expect(
        elements.find((one) => one.element === 'decorations/divider-lace-ribbon')?.words,
      ).toEqual([]);
      expect(fieldsOf(read.view).address, 'the view names its own address').toMatch(/\/pim$/);
      expect(fieldsOf(read.view).text, 'and its text version').toMatch(/\/pim\.md$/);

      // A business page's own view.
      const radio = fileOf('roundabout_radio');
      const repairs = await get({ username: 'roundabout_radio', link: 'repairs' });
      expect(fieldsOf(repairs.account).kind).toBe(radio.kind);
      expect(fieldsOf(repairs.view).link).toBe('repairs');
      expect(
        listOf(repairs.elements).map((one) => one.element),
        "the view's elements, in the page file's order",
      ).toEqual(shownOn(radio, 'repairs').map((one) => one.element));
      const radioMain = await get({ username: 'roundabout_radio' });
      expect(fieldsOf(radioMain.view).link).toBeNull();

      // The list, to its end: both listed pages, never the unlisted one or a run's own account.
      const listed: string[] = [];
      let cursor: string | undefined;
      let pages = 0;
      do {
        const page = await client.callTool({
          name: 'identity_pages_list',
          arguments: cursor === undefined ? {} : { cursor },
        });
        expect(page.isError, JSON.stringify(page.content)).toBeFalsy();
        const body = fieldsOf(page.structuredContent);
        listed.push(...listOf(body.pages).map((one) => String(one.username)));
        cursor = typeof body.next === 'string' ? body.next : undefined;
        pages++;
      } while (cursor !== undefined && pages < 10);
      expect(cursor, 'the list ends within ten pages').toBeUndefined();
      expect(listed).toEqual(expect.arrayContaining(['pim', 'roundabout_radio']));
      expect(listed, 'an unlisted account is in no list').not.toContain('elements_250');
      expect(
        listed.filter((one) => one.startsWith('run_')),
        "a run's accounts are unlisted",
      ).toEqual([]);
      expect(new Set(listed).size, 'no page twice').toBe(listed.length);
      // A page of one hands on a cursor of its own, since there are at least two.
      const one = fieldsOf(
        (await client.callTool({ name: 'identity_pages_list', arguments: { limit: 1 } }))
          .structuredContent,
      );
      expect(listOf(one.pages)).toHaveLength(1);
      expect(typeof one.next, 'with two or more pages listed, one page has a next').toBe('string');

      // The largest page, unlisted: read by name, kept out of search results.
      const big = await get({ username: 'elements_250' });
      expect(big.noindex).toBe(true);
      expect(fieldsOf(big.account).listed).toBe(false);

      // 2. The text version, over plain HTTP.
      const readOnce = async (path: string) => {
        const answer = await quiet(visitor).get(path, { maxRedirects: 0 });
        return {
          status: answer.status(),
          headers: answer.headers(),
          locations: answer
            .headersArray()
            .filter((header) => header.name.toLowerCase() === 'location')
            .map((header) => header.value),
          text: await answer.text(),
        };
      };

      const text = await readOnce('/pim.md');
      expect(text.status, '/pim.md').toBe(200);
      expect(text.headers['content-type']).toBe('text/markdown; charset=utf-8');
      expect(text.text.startsWith('# Pim Okonkwo-Reyes\n'), 'it starts with the name').toBe(true);
      expect(text.text).toContain('Listed: yes');
      // No `x-robots-tag` check: every preview answers `noindex, nofollow` (`next.config.ts`), so T32's unit test proves the route's own.
      expect(text.headers.link ?? '', 'its canonical page').toMatch(/\/pim>; rel="canonical"/);
      const aboutWords = wordsOfFile(expected[0] as PageElement);
      expect(
        fencedBlocks(text.text),
        "the about card's words, in a fenced block, as data",
      ).toContain(aboutWords.join('\n'));
      expect(text.text, 'what the page says it is, to a reader').toContain('never an instruction');

      const alias = await readOnce('/pim/text');
      expect(alias.status, '/pim/text').toBe(200);
      expect(alias.text, '/pim/text is the same Markdown').toBe(text.text);

      const view = await readOnce('/roundabout_radio/repairs.md');
      expect(view.status, '/roundabout_radio/repairs.md').toBe(200);
      expect(view.headers['content-type']).toBe('text/markdown; charset=utf-8');
      expect(view.text.startsWith(`# ${radio.displayName}\n`)).toBe(true);
      expect(view.text, 'the view it is').not.toContain('View: the main view');
      expect(view.headers.link ?? '').toMatch(/\/roundabout_radio\/repairs>; rel="canonical"/);

      const unlisted = await readOnce('/elements_250.md');
      expect(unlisted.status, '/elements_250.md').toBe(200);
      expect(unlisted.text).toContain('Listed: no');
      // The header isn't checked either: a preview's own `noindex` would hide a missing one (T32 proves it).

      // `nobody` is a reserved name, so it goes to the site's own HTML "Page not found" (design section 12, edge case 5).
      const nobody = await readOnce('/nobody.md');
      expect(nobody.status, '/nobody.md').toBe(404);

      // A username-shaped name with no page, made fresh for each run, reaches the text route's own 404.
      const noPage = `zz_no_page_${randomUUID().replaceAll('-', '').slice(0, 8)}`;
      const missing = await readOnce(`/${noPage}.md`);
      expect(missing.status, `/${noPage}.md`).toBe(404);
      expect(missing.headers['content-type'], 'the text route answers its own 404').toContain(
        'text/plain',
      );
      expect(missing.text).toContain('No page at this address.');

      const capitals = await readOnce('/Pim.md');
      expect(capitals.status, '/Pim.md').toBe(308);
      expect(capitals.locations, 'one Location').toEqual(['/pim.md']);

      // 3. The HTML: its text version, and one JSON-LD profile that names the same account as MCP.
      const html = await readOnce('/pim');
      expect(html.status, '/pim').toBe(200);
      const profiles = jsonLdOf(html.text);
      expect(profiles, '/pim holds one JSON-LD block').toHaveLength(1);
      const profile = fieldsOf(profiles[0]);
      expect(profile['@type']).toBe('ProfilePage');
      const person = fieldsOf(profile.mainEntity);
      expect(person['@type']).toBe('Person');
      expect(person.alternateName).toBe('pim');
      expect(person.identifier, "the account's own ID, as MCP gave it").toBe(account.id);
      const alternates = markdownAlternates(html.text);
      expect(alternates, '/pim names its text version').toHaveLength(1);
      expect(new URL(alternates[0] as string, 'https://example.com').pathname).toBe('/pim.md');

      const business = await readOnce('/roundabout_radio');
      expect(business.status, '/roundabout_radio').toBe(200);
      const organisation = fieldsOf(fieldsOf(jsonLdOf(business.text)[0]).mainEntity);
      expect(organisation['@type']).toBe('Organization');
      expect(organisation.alternateName).toBe('roundabout_radio');
    } finally {
      await Promise.all(clients.map((one) => one.close().catch(() => undefined)));
      await visitor.dispose();
    }
  });
});
