import { files } from './made/files.ts';
import type { FileLine } from './types.ts';

/**
 * The gate's list: a file is taken only if it stands here, with this very hash. `name` is "small/eleven-left@1"; the elements'
 * shared scripts are "kit/small@1".
 */
export async function filesOf(name: string): Promise<readonly FileLine[] | null> {
  if (!Object.hasOwn(files, name)) return null;
  return ((await files[name]?.())?.default as readonly FileLine[] | undefined) ?? null;
}

export async function fileOf(name: string, path: string): Promise<FileLine | null> {
  return (await filesOf(name))?.find(([at]) => at === path) ?? null;
}

/** Everything that has to be there, for a check of what is still missing. */
export const names = (): readonly string[] => Object.keys(files);
