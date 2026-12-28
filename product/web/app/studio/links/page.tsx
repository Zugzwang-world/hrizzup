import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Links } from '@/components/studio/links/links.tsx';
import { says } from '@/content/words/studio.ts';
import { type Asked, opened } from '../open.ts';

export const metadata: Metadata = { title: says.links.title };

export default async function LinksPage({ searchParams }: { searchParams: Asked }) {
  const { id, start } = await opened(searchParams);
  return (
    <Suspense>
      <Links id={id} start={start} />
    </Suspense>
  );
}
