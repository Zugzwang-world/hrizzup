import { shelf } from '@hrizzup/shelf/all';
import { identityEnabled, siteOrigin } from '@/lib/env.ts';
import { pageAddress } from './forms/addresses.ts';
import { noindexOf } from './forms/elements.ts';
import { sheetText } from './forms/sheet.ts';
import { pageText } from './forms/text.ts';
import { parseAddress, readPublicPage } from './page.ts';
import { acctTag, nameTag, tagPage } from './tags.ts';

/**
 * What the two text routes do (docs/design/identity-machine.md, sections 3 and 11.3, rules 16 and 17): `app/[username]/text/route.ts`
 * answers a page's main view as Markdown and `app/[username]/text/[link]/route.ts` any other view, at `hrizzup.com/<username>.md` and
 * `hrizzup.com/<username>/<link>.md` (the two `afterFiles` rewrites in `lib/routing/rewrites.ts` send those here), and both are
 * only their route's settings and a call to `serveText`. Like the pages, the routes are ISR: Next.js renders each address once and
 * keeps the copy for an hour, Vercel serves it from the edge until a write clears it by tag. Neither this nor anything it imports
 * reads cookies, headers, the query or the draft mode, and nothing here touches the request at all: the text is the same for every
 * reader (`static.test.ts` holds it to that).
 */

const TEXT_TYPE = 'text/markdown; charset=utf-8';
const PLAIN_TYPE = 'text/plain; charset=utf-8';

/** A 404 for an address that has no text: plain text, never Markdown, so nothing mistakes it for a page. */
const notFound = (): Response =>
  new Response('No page at this address.\n', {
    status: 404,
    headers: { 'Content-Type': PLAIN_TYPE },
  });

/** A redirect has no body and one `Location`. */
const redirectTo = (status: 307 | 308, location: string): Response =>
  new Response(null, { status, headers: { Location: location } });

/** The text address of a (lower-case) path: `/pim` is `/pim.md`, `/pim/repairs` is `/pim/repairs.md`. */
const textPath = (page: string): string => `${page}.md`;

/**
 * The text for an address, in this order:
 *
 * 1. `identityEnabled()`, else a 404, before anything else: production has no pages until launch.
 * 2. The address's own shape. Capitals in a name that is otherwise right: 308 to the lower-case `.md` address, with no tag and no
 *    read. An address that can't be a name or a slug: tagged with the name when the name part fits, then a 404, with no read.
 * 3. One read of `identity.public_page` (the page's own: as nobody, 3 seconds at most). An exception propagates: a 500, which
 *    Vercel doesn't keep, and a background refresh keeps the old copy.
 * 4. A held name: tagged with both names, then a 307 to the new name's text (and link).
 * 5. No page: tagged with the name, then a 404.
 * 6. A page: tagged with the name and its account, then a 200 with its text, the canonical address of its page and, for a page
 *    search engines are asked to keep out, `X-Robots-Tag: noindex`.
 *
 * Every tagged answer lives the page's hour, and none carries `stale-while-revalidate` (`tags.ts`).
 */
export async function serveText(username: string, link: string | null): Promise<Response> {
  if (!identityEnabled()) return notFound();
  const address = parseAddress(username, link);
  if ('recase' in address) return redirectTo(308, textPath(address.recase));
  if ('bad' in address) {
    await tagPage(address.bad === null ? [] : [nameTag(address.bad)]);
    return notFound();
  }
  const answer = await readPublicPage(address.name, address.link);
  if ('studio' in answer) {
    await tagPage([nameTag(address.name), acctTag(answer.studio.account)]);
    const origin = siteOrigin();
    return new Response(sheetText(answer.studio, address.name, origin, shelf), {
      status: 200,
      headers: {
        'Content-Type': TEXT_TYPE,
        Link: `<${pageAddress(origin, address.name, address.link)}>; rel="canonical"`,
      },
    });
  }
  if (!answer.found) {
    if ('redirect' in answer) {
      const { username: current, link: target } = answer.redirect;
      await tagPage([nameTag(address.name), nameTag(current)]);
      return redirectTo(307, textPath(target ? `/${current}/${target}` : `/${current}`));
    }
    await tagPage([nameTag(address.name)]);
    return notFound();
  }
  await tagPage([nameTag(address.name), acctTag(answer.account.id)]);
  const origin = siteOrigin();
  const headers: Record<string, string> = {
    'Content-Type': TEXT_TYPE,
    Link: `<${pageAddress(origin, answer.account.username, answer.link.slug)}>; rel="canonical"`,
  };
  if (noindexOf(answer)) headers['X-Robots-Tag'] = 'noindex';
  return new Response(pageText(answer, origin), { status: 200, headers });
}
