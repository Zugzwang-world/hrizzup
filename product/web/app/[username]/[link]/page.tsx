import type { Metadata } from 'next';
import { serveMetadata, servePage } from '@/lib/identity/serve.tsx';

/**
 * One of a page's other views at `hrizzup.com/<username>/<link>`: the same ISR page as the root view's
 * (`app/[username]/page.tsx`), with the same settings and the same code (`lib/identity/serve.tsx`).
 */
export const revalidate = 3600;

export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ username: string; link: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username, link } = await params;
  return serveMetadata(username, link);
}

export default async function IdentityLinkPage({ params }: Props) {
  const { username, link } = await params;
  return servePage(username, link);
}
