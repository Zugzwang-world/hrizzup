import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Pages } from '@/components/studio/people/pages.tsx';
import { people } from '@/content/words/people.ts';
import { studioEnabled } from '@/lib/env.ts';
import { mine } from '../open.ts';
import { Whose } from '../whose.tsx';

export const metadata: Metadata = { title: people.pages.title };
export const dynamic = 'force-dynamic';

export default async function PagesPage() {
  if (!studioEnabled()) notFound();
  return (
    <>
      <Whose />
      <Pages made={await mine()} />
    </>
  );
}
