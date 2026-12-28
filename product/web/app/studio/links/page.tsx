import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Links } from '@/components/studio/links/links.tsx';
import { linkWords } from '@/content/words/studio-links.ts';
import { type Asked, behind, opened } from '../open.ts';
import { Whose } from '../whose.tsx';

export const metadata: Metadata = { title: linkWords.title };

export default async function LinksPage({ searchParams }: { searchParams: Asked }) {
  const { page } = await searchParams;
  const named = typeof page === 'string' ? page : null;
  const [{ id, start }, known] = await Promise.all([opened(searchParams), named && behind(named)]);
  return (
    <Suspense>
      <Whose />
      <Links id={id} start={start} behind={named ? known || null : await behind(id)} />
    </Suspense>
  );
}
