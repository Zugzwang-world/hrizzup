import type { Metadata } from 'next';
import { Studio } from '@/components/studio/index.tsx';
import { ai } from '@/content/words/studio-ai.ts';
import { type Asked, opened } from '../open.ts';

export const metadata: Metadata = { title: ai.title };

/** The builder with "Your AI" open. */
export default async function AiPage({ searchParams }: { searchParams: Asked }) {
  const { id, start } = await opened(searchParams);
  return <Studio id={id} start={start} openAt="ai" />;
}
