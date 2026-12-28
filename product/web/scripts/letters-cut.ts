import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Cuts the camera's typefaces (`lib/photographer/letters.ts`) into pieces the hash gate takes, and writes the list the camera puts them
 * together from. Then the pieces are sent like an element's files, with `shelf-send.ts`:
 *
 *     node scripts/letters-cut.ts <folder of .ttf files> <folder for the pieces>
 */
const PIECE = 3_900_000;
const [from, into] = process.argv.slice(2);
if (!from || !into)
  throw new Error('letters-cut.ts <folder of .ttf files> <folder for the pieces>');
mkdirSync(into, { recursive: true });
const list = readdirSync(from)
  .filter((name) => /\.(ttf|otf)$/.test(name))
  .sort()
  .map((name) => {
    const bytes = readFileSync(join(from, name));
    const pieces: [sha256: string, bytes: number][] = [];
    for (let at = 0; at < bytes.byteLength; at += PIECE) {
      const piece = bytes.subarray(at, at + PIECE);
      const sha256 = createHash('sha256').update(piece).digest('hex');
      writeFileSync(join(into, sha256), piece);
      pieces.push([sha256, piece.byteLength]);
    }
    return { name, pieces };
  });
const path = new URL('../lib/photographer/letters.json', import.meta.url);
writeFileSync(path, `${JSON.stringify(list, null, 2)}\n`);
