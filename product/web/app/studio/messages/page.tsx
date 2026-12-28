import type { Metadata } from 'next';
import { Pile } from '@/components/studio/people/pile.tsx';
import { people } from '@/content/words/people.ts';
import { type Asked, opened } from '../open.ts';

export const metadata: Metadata = { title: people.pile.title };

export default async function MessagesPage({ searchParams }: { searchParams: Asked }) {
  const { id, start } = await opened(searchParams);
  return <Pile id={id} start={start} />;
}
