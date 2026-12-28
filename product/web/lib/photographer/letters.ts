import { mkdir, rename, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { shelfKey } from '@/lib/studio/embed.ts';
import type { Objects } from '@/lib/studio/objects.ts';
import list from './letters.json' with { type: 'json' };

/**
 * The machine a function runs on knows Latin, Greek and Cyrillic letters and nothing else. So the camera brings typefaces for emoji and
 * the scripts people write their names in, as a phone has them (Noto; THIRD_PARTY_NOTICES.md). They lie in storage beside the elements'
 * files, cut into pieces the hash gate takes, so they weigh nothing in the function itself.
 */
export const LETTERS = list as unknown as readonly {
  name: string;
  pieces: [sha256: string, bytes: number][];
}[];

/** Where the browser looks for typefaces (`@sparticuz/chromium` says so in its own settings). */
const FONTS = join(tmpdir(), 'fonts', 'letters');

/** Puts them where the browser finds them. One that can't be had is left out: a photograph with a gap is better than none. */
export async function layLetters(from: Objects, into = FONTS): Promise<number> {
  await mkdir(into, { recursive: true });
  const laid = await Promise.all(
    LETTERS.map(async ({ name, pieces }) => {
      try {
        const parts = await Promise.all(
          pieces.map(async ([sha256]) => {
            const read = await from.open(shelfKey(sha256));
            if (read?.status !== 200) {
              await read?.body?.cancel();
              throw new Error('not there');
            }
            return new Uint8Array(await new Response(read.body).arrayBuffer());
          }),
        );
        await writeFile(join(into, `${name}.new`), Buffer.concat(parts));
        await rename(join(into, `${name}.new`), join(into, name));
        return true;
      } catch (error) {
        console.error(`photographer: no ${name}: ${error instanceof Error ? error.name : ''}`);
        return false;
      }
    }),
  );
  return laid.filter(Boolean).length;
}
