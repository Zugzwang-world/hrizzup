import type { Metadata } from 'next';
import { Give } from '@/components/studio/people/give.tsx';
import { people } from '@/content/words/people.ts';
import { type Asked, opened } from '../open.ts';
import { Whose } from '../whose.tsx';

export const metadata: Metadata = { title: people.gift.give };

export default async function GivePage({ searchParams }: { searchParams: Asked }) {
  const { id, start } = await opened(searchParams);
  return (
    <>
      <Whose />
      <Give id={id} start={start} given={null} />
    </>
  );
}
