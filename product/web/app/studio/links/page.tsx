import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Links } from '@/components/studio/links/links.tsx';
import { linkWords } from '@/content/words/studio-links.ts';
import { type Asked, behind, opened } from '../open.ts';

export const metadata: Metadata = { title: linkWords.title };

export default async function LinksPage({ searchParams }: { searchParams: Asked }) {
  const { id, start } = await opened(searchParams);
  return (
    <Suspense>
      <Links id={id} start={start} behind={await behind(id)} />
    </Suspense>
  );
}
