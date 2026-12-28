import { StorageUnavailable } from '@/lib/social/media/storage.ts';
import { type Objects, objects } from './objects.ts';
import { noFile, sendFile } from './send-file.ts';

/**
 * `/files/<id>/<size>`: a person's file by an id nobody can guess, a long text of theirs (`/files/<id>/doc`), or a photograph of a
 * thing (`/files/still/<name>.webp`). Whoever knows the address may read it, in pieces, from anywhere, and nobody can run it.
 */
const FILE = /^[fd]_[A-Za-z0-9]{16}$/;
/** Which one of it, and which look made it (`files.ts`). */
const SIZE = /^[a-z0-9]{1,8}(-[a-z0-9]{8})?$/;
const STILL = /^[0-9a-f]{32}\.webp$/;
/** What we keep ourselves. Anything else in the bucket under such a name would be somebody's trick, and isn't there. */
const TYPES =
  /^(image\/(avif|webp|jpeg|png)|audio\/(wav|ogg|webm|mpeg|mp4)|model\/gltf-binary|application\/json)$/;

const tagOf = (id: string, size: string): string | null => {
  if (id === 'still') return STILL.test(size) ? stillTag(size.slice(0, -'.webp'.length)) : null;
  return FILE.test(id) && SIZE.test(size) ? fileTag(id) : null;
};
/** What clears the edge's copies of a file or a still. */
export const fileTag = (id: string): string => `studio:file:${id}`;
export const stillTag = (name: string): string => `studio:still:${name}`;

let kept: Objects | null | undefined;
/** Asked for once in a process: nothing about it changes while that runs. */
const ours = (): Objects | null => {
  kept ??= objects();
  return kept;
};

export async function serveFile(
  [id, size]: readonly [string, string],
  { range = null, withBody = true }: { range?: string | null; withBody?: boolean } = {},
  from: Objects | null = ours(),
): Promise<Response> {
  const tag = tagOf(id, size);
  if (tag === null) return noFile();
  try {
    const read = await from?.open(`studio/${id}/${size}`, range);
    if (!read || (read.status !== 416 && !TYPES.test(read.type))) {
      await read?.body?.cancel();
      return noFile();
    }
    if (!withBody) await read.body?.cancel();
    return sendFile(withBody ? read : { ...read, body: null }, { type: read.type, tag });
  } catch (error) {
    if (error instanceof StorageUnavailable) return noFile(503);
    throw error;
  }
}
