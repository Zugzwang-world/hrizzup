import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { MyCode } from '@/components/studio/people/my-code.tsx';
import { people } from '@/content/words/people.ts';
import { studioEnabled } from '@/lib/env.ts';

export const metadata: Metadata = { title: people.met.show };
export const dynamic = 'force-dynamic';

export default function CodePage() {
  if (!studioEnabled()) notFound();
  return <MyCode />;
}
