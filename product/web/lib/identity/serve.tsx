import type { Metadata } from 'next';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import type { ReactElement } from 'react';
import { PublicSheet, sheetTitle } from '@/components/public/sheet.tsx';
import { identityEnabled, siteOrigin } from '@/lib/env.ts';
import { pageAddress, textAddress } from './forms/addresses.ts';
import { jsonLdText, profileJsonLd } from './forms/jsonld.ts';
import { sheetJsonLd } from './forms/sheet.ts';
import { Frame } from './frame.tsx';
import { pageMetadata, pageModel } from './model.ts';
import { loadPublicPage, parseAddress } from './page.ts';
import { acctTag, nameTag, tagPage } from './tags.ts';

/**
 * What the two identity routes do (docs/design/pages.md, section 3.1, rules 5 and 6): `app/[username]/page.tsx` serves a root view
 * (`link` is null) and `app/[username]/[link]/page.tsx` any other, and both are only their route's settings and a call to these.
 * Neither this nor anything it imports reads cookies, headers, the query or the draft mode: a page is the same for every visitor,
 * which is what lets Next.js keep it as one cached page (`static.test.ts` holds it to that).
 */

/**
 * The page for an address, in this order:
 *
 * 1. `identityEnabled()`, else `notFound()`, before anything else: production has no pages until launch, and its empty
 *    database is never asked.
 * 2. The address's own shape. Capitals in a name that is otherwise right: 308 to the lower-case address (`permanentRedirect`),
 *    with no tag and no read. An address that can't be a name or a slug: tagged with the name when the name part fits, then
 *    `notFound()`, with no read.
 * 3. One read (`readPublicPage`). An exception propagates (a 500, which Vercel doesn't cache; a background refresh keeps
 *    the old copy): a failed read never becomes a "not found".
 * 4. A held name: tagged with both names, then a 307 to the new name (and link).
 * 5. No page (`no_name`, `no_link`, `unpublished`): tagged with the name, then `notFound()`.
 * 6. A page made in the studio: tagged with the name and its account, then drawn as its main link shows it.
 * 7. A page of the first kind: tagged with the name and its account, then drawn, with its structured labels (schema.org's `ProfilePage`, as JSON-LD)
 *    in a script element before the frame (docs/design/identity-machine.md, section 6).
 *
 * Every tagged answer lives the same edge life (`PAGE_LIFE_SECONDS`, the site's `expireTime`), so none carries `stale-while-revalidate`.
 */
export async function servePage(username: string, link: string | null): Promise<ReactElement> {
  if (!identityEnabled()) notFound();
  const address = parseAddress(username, link);
  if ('recase' in address) permanentRedirect(address.recase);
  if ('bad' in address) {
    await tagPage(address.bad === null ? [] : [nameTag(address.bad)]);
    notFound();
  }
  const answer = await loadPublicPage(address.name, address.link);
  if ('studio' in answer) {
    const { studio } = answer;
    await tagPage([nameTag(address.name), acctTag(studio.account)]);
    return (
      <PublicSheet
        {...studio}
        labels={jsonLdText(sheetJsonLd(studio, address.name, siteOrigin()))}
      />
    );
  }
  const model = pageModel(address.name, answer);
  await tagPage(model.tags);
  if (model.kind === 'redirect') redirect(model.target);
  if (model.kind === 'missing' || !answer.found) notFound();
  return (
    <>
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD is only ever written as the text of a script, which `jsonLdText` escapes so that no `<`, `>` or `&` (and so no `</script>`) can stand in it (forms/jsonld.test.ts, T30)
        dangerouslySetInnerHTML={{ __html: jsonLdText(profileJsonLd(answer, siteOrigin())) }}
      />
      <Frame
        displayName={model.displayName}
        account={model.account}
        views={model.views}
        elements={model.elements}
      />
    </>
  );
}

/**
 * A found page's metadata, and `{}` for everything else. It never throws, and it reads nothing unless `identityEnabled()` holds and
 * the address gives a name as it is (a capital or a bad link is the page's own 308 or 404, which draws no title). The read is the
 * page's own, shared through React's `cache()`; if it fails, the page's own call fails the same way and the visitor gets the 500.
 */
export async function serveMetadata(username: string, link: string | null): Promise<Metadata> {
  try {
    if (!identityEnabled()) return {};
    const address = parseAddress(username, link);
    if (!('name' in address)) return {};
    const answer = await loadPublicPage(address.name, address.link);
    if ('studio' in answer) {
      const [origin, { name, link }] = [siteOrigin(), address];
      return {
        ...sheetTitle(answer.studio),
        alternates: {
          canonical: pageAddress(origin, name, link),
          types: { 'text/markdown': textAddress(origin, name, link) },
        },
      };
    }
    const model = pageModel(address.name, answer);
    return model.kind === 'page' ? pageMetadata(model, siteOrigin()) : {};
  } catch {
    return {};
  }
}
