import { serveText } from '@/lib/identity/text-route.ts';

/**
 * A page's main view as Markdown (docs/design/identity-machine.md, sections 3 and 9), behind `hrizzup.com/<username>.md`: `text` is a
 * reserved word, so no view can be called it, and the rewrite in `lib/routing/rewrites.ts` is what gives the shorter address. An ISR
 * route handler exactly as the page is: rendered once on its first request (`generateStaticParams` lists none), kept for an hour, and
 * cleared by the page's own tags. It never touches the request, cookies, headers or the query (`lib/identity/static.test.ts`).
 * Everything it does is in `lib/identity/text-route.ts`, the same code the other views' route uses.
 */
export const revalidate = 3600;

export function generateStaticParams() {
  return [];
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ username: string }> },
) {
  const { username } = await params;
  return serveText(username, null);
}
