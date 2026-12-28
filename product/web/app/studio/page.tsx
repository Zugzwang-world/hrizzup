import { Studio } from '@/components/studio/index.tsx';
import { type Asked, opened } from './open.ts';
import { Whose } from './whose.tsx';

/**
 * The builder. `at` names a thing that is chosen and brought into sight: one that was just put there, or one to mend. With `write` its
 * fields stand open.
 */
export default async function StudioPage({ searchParams }: { searchParams: Asked }) {
  const { id, start } = await opened(searchParams);
  const { at, write } = await searchParams;
  const chosen =
    typeof at === 'string' ? { at, ...(write ? { openAt: 'change' as const } : {}) } : {};
  return (
    <>
      <Whose />
      <Studio id={id} start={start} {...chosen} />
    </>
  );
}
