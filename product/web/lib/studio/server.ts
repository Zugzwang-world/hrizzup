import { join } from 'node:path';
import type { Records } from '@hrizzup/page';
import { shelf } from '@hrizzup/shelf/all';
import { currentEnvironment } from '@/lib/env.ts';
import { type FileShelf, filesIn } from './files.ts';
import type { Store } from './store.ts';
import { memoryStore } from './store-memory.ts';

/** What the builder's server side works on. */
export type Studio = { store: Store; files: FileShelf; shelf: Records; isStandIn: boolean };

type Env = Readonly<Record<string, string | undefined>>;
/** One for the whole process: Next.js loads a module more than once in development, and there must be one memory. */
const held = globalThis as { hzStudio?: { at: string; studio: Studio } };

/**
 * The store and the files, or null where nothing is set up yet. With `STUDIO_STORE=memory` (development only, never on Vercel) that is
 * the stand-in: pages in `STUDIO_DIR` (`/tmp/hz-studio`), files in `FILES_DIR` (its `files` folder).
 */
export function studio(env: Env = process.env): Studio | null {
  if (env.STUDIO_STORE !== 'memory' || currentEnvironment(env) !== 'development') return null;
  const folder = env.STUDIO_DIR ?? '/tmp/hz-studio';
  const files = env.FILES_DIR ?? join(/* turbopackIgnore: true */ folder, 'files');
  const at = `${folder} ${files}`;
  if (held.hzStudio?.at !== at) {
    const made = { store: memoryStore(folder), files: filesIn(files), shelf, isStandIn: true };
    held.hzStudio = { at, studio: made };
  }
  return held.hzStudio.studio;
}
