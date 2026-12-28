import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Studio } from '@/components/studio/later.tsx';
import { Pages } from '@/components/studio/people/pages.tsx';
import { ai } from '@/content/words/studio-ai.ts';
import { studioEnabled } from '@/lib/env.ts';
import { type Asked, mine, opened } from '../open.ts';
import { Whose } from '../whose.tsx';

export const metadata: Metadata = { title: ai.title };

/** The builder with "Your AI" open. Whoever has no page yet begins one here, and finds their AI at this address afterwards. */
export default async function AiPage({ searchParams }: { searchParams: Asked }) {
  if (studioEnabled() && (await searchParams).page === undefined) {
    const made = await mine();
    if (!made?.length)
      return (
        <>
          <Whose />
          <Pages made={made} />
        </>
      );
  }
  const { id, start } = await opened(searchParams);
  return (
    <Suspense>
      <Whose />
      <Studio id={id} start={start} openAt="ai" />
    </Suspense>
  );
}
