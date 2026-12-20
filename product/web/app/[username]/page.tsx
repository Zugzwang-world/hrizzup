import type { Metadata } from 'next';
import { serveMetadata, servePage } from '@/lib/identity/serve.tsx';

/**
 * A page's root view at `hrizzup.com/<username>` (docs/design/pages.md, section 3.1): an ISR page, so Next.js renders it once and
 * keeps the copy for an hour, and Vercel serves that copy from the edge until a write clears it by tag. Rendered on the first
 * request for each address (`generateStaticParams` lists none, so a new account needs no deploy). It reads only
 * `identity.public_page`, and never cookies, headers or the query: it is the same for every visitor (`lib/identity/static.test.ts`).
 * Everything it does is in `lib/identity/serve.tsx`, the same code the page's other views use.
 */
export const revalidate = 3600;

export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ username: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  return serveMetadata(username, null);
}

export default async function IdentityPage({ params }: Props) {
  const { username } = await params;
  return servePage(username, null);
}
