import type { Metadata } from 'next';
import { Publish } from '@/components/studio/publish/publish.tsx';
import { goingWords } from '@/content/words/studio-going.ts';
import { type Asked, host, opened } from '../open.ts';

export const metadata: Metadata = { title: goingWords.going.title };

export default async function PublishPage({ searchParams }: { searchParams: Asked }) {
  const { id, start, address, signedIn } = await opened(searchParams);
  const siteKey = process.env.TURNSTILE_SITE_KEY;
  return <Publish {...{ id, start, address, signedIn, siteKey, host: host() }} />;
}
