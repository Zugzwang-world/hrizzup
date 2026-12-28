import type { Metadata } from 'next';
import { linkMetadata, serveLink } from '@/lib/studio/serve-link.tsx';

type Props = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return linkMetadata((await params).code, null);
}

/** A page as one private link shows it. */
export default async function LinkPage({ params }: Props) {
  return serveLink((await params).code, null);
}
