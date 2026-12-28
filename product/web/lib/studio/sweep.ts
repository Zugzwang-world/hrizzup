import { dangerouslyDeleteByTag } from '@vercel/functions';
import type { Objects } from './objects.ts';
import { fileTag, stillTag } from './serve-file.ts';
import type { Trash } from './store.ts';

/**
 * Takes away what nobody names any more: the objects of files and photographs whose pages are gone, a few after each new file, so
 * there is no job to look after. The object goes first, then the edge's copies of it; only then is it struck off, so whatever fails
 * comes round again. Never throws: nobody waits for it.
 */
export async function sweep(
  trash: Trash,
  objects: Objects,
  clear: (tags: string[]) => Promise<unknown> = clearEdge,
  count = 20,
): Promise<number> {
  try {
    const taken = await trash.take(count);
    if (taken.length === 0) return 0;
    const isGone = await Promise.all(taken.map((object) => objects.remove(object)));
    const gone = taken.filter((_, at) => isGone[at]);
    const tags = [...new Set(gone.flatMap(tagOf))];
    if (tags.length > 0) await clear(tags);
    if (gone.length > 0) await trash.done(gone);
    return gone.length;
  } catch (error) {
    console.error('studio: the trash was not emptied', error instanceof Error ? error.name : '');
    return 0;
  }
}

/** `studio/<id>/<size>` or `studio/still/<name>.webp`. */
const tagOf = (object: string): string[] => {
  const [, id = '', size = ''] = object.split('/');
  if (id === 'still') return [stillTag(size.replace(/\.webp$/, ''))];
  return id ? [fileTag(id)] : [];
};

/** The most tags Vercel takes in one call. */
const TAGS_AT_ONCE = 16;

async function clearEdge(tags: string[]): Promise<void> {
  if (!process.env.VERCEL) return;
  for (let at = 0; at < tags.length; at += TAGS_AT_ONCE) {
    await dangerouslyDeleteByTag(tags.slice(at, at + TAGS_AT_ONCE));
  }
}
