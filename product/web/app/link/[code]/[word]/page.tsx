import type { Metadata } from 'next';
import { linkMetadata, serveLink } from '@/lib/studio/serve-link.tsx';

type Props = { params: Promise<{ code: string; word: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code, word } = await params;
  return linkMetadata(code, word);
}

/** One of the further pages behind a private link. */
export default async function LinkRoomPage({ params }: Props) {
  const { code, word } = await params;
  return serveLink(code, word);
}
