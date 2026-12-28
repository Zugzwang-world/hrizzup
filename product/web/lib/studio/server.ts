import type { Records } from '@hrizzup/page';
import { shelf } from '@hrizzup/shelf/all';
import { database } from '@/lib/db.ts';
import { currentEnvironment } from '@/lib/env.ts';
import type { Purge } from '@/lib/identity/purge.ts';
import { clearPages } from './clear.ts';
import { filesPlace, folderPlace, type Place } from './files.ts';
import { folderOf } from './objects.ts';
import { type Quick, quickHere, quickOf } from './quick.ts';
import type { Store } from './store.ts';
import { databaseStore } from './store-database.ts';
import { memoryStore } from './store-memory.ts';

/** What the builder's server side works on. `files` is null where the bucket's keys are missing. */
export type Studio = {
  store: Store;
  files: Place | null;
  /** Null where a deployed site has no Redis. */
  quick: Quick | null;
  shelf: Records;
  /** Clears what visitors were given before a change, and has it drawn anew; whether they see it now. */
  clear(purge: Purge, draw: () => Promise<void>): Promise<boolean>;
  isStandIn: boolean;
};

type Env = Readonly<Record<string, string | undefined>>;
/** One for the whole process: Next.js loads a module more than once in development, and there must be one memory. */
const held = globalThis as { hzStudio?: { at: string; studio: Studio } };

/**
 * The store and the files, or null where there is no database. With `STUDIO_STORE=memory` (development only, never on Vercel) it is the
 * stand-in: pages in `STUDIO_DIR` (`/tmp/hz-studio`), files in `FILES_DIR` (its `files` folder).
 */
export function studio(env: Env = process.env): Studio | null {
  if (env.STUDIO_STORE !== 'memory' || currentEnvironment(env) !== 'development') {
    const pool = database();
    if (!pool) return null;
    real ??= {
      store: databaseStore(pool),
      files: filesPlace(env),
      quick: quickOf(env),
      shelf,
      clear: clearPages,
      isStandIn: false,
    };
    return real;
  }
  const folder = env.STUDIO_DIR ?? '/tmp/hz-studio';
  const files = folderOf(env);
  const at = `${folder} ${files}`;
  if (held.hzStudio?.at !== at) {
    held.hzStudio = {
      at,
      studio: {
        store: memoryStore(folder),
        files: folderPlace(files),
        quick: quickHere(),
        shelf,
        clear: clearPages,
        isStandIn: true,
      },
    };
  }
  return held.hzStudio.studio;
}
let real: Studio | undefined;
