import type { Metadata } from 'next';
import { MyCode } from '@/components/studio/people/my-code.tsx';
import { people } from '@/content/words/people.ts';
import { type Asked, opened } from '../open.ts';

export const metadata: Metadata = { title: people.met.show };

export default async function CodePage({ searchParams }: { searchParams: Asked }) {
  const { start } = await opened(searchParams);
  return <MyCode name={start.page.name} />;
}
