import { Studio } from '@/components/studio/index.tsx';
import { type Asked, opened } from './open.ts';

/** The builder. `at` names a thing that is chosen and brought into sight: one that was just put there, or one to mend. */
export default async function StudioPage({ searchParams }: { searchParams: Asked }) {
  const { id, start } = await opened(searchParams);
  const { at } = await searchParams;
  return <Studio id={id} start={start} {...(typeof at === 'string' ? { at } : {})} />;
}
