import type { FileFacts } from '@hrizzup/page';
import { sharpOf } from '@/lib/social/media/image.ts';
import type { Objects } from '../studio/objects.ts';

/**
 * Their photos as a person's own AI sees them: one by itself, or up to twelve on one sheet, row by row in the order they are named
 * beside it. There are no numbers on the sheet, since the server has no letters to draw. Made from what we serve anyway, so nothing
 * the camera wrote into a photo is in it.
 */
export const ON_A_SHEET = 12;
export const IN_A_ROW = 4;
const CELL = { wide: 300, tall: 260 };
const GAP = 12;
const ALONE = 1000;
/** Behind a cut-out and between two photos: a colour that neither black nor white ink is lost on. */
const GREY = '#8d8d8d';
/** Apps hand on 150,000 letters at most, and a picture is a third longer in letters than in bytes. */
const MOST_BYTES = 95_000;
const MOST_SECONDS = 8;

/** `jpeg` in base64, or null when none of them could be read; `lost`: those that couldn't, each a white gap on the sheet. */
export async function pictureOf(
  objects: Objects,
  shown: readonly FileFacts[],
): Promise<{ jpeg: string | null; lost: string[] }> {
  const files = shown.slice(0, ON_A_SHEET);
  const [only, ...others] = files;
  if (!only) return { jpeg: null, lost: [] };
  const sharp = await sharpOf();
  const lost: string[] = [];
  /** Whatever is the matter with one of them, the others are shown. */
  const made = async (
    file: FileFacts,
    wide: number,
    how: (bytes: Uint8Array) => Promise<Buffer>,
  ) => {
    try {
      const bytes = await bytesOf(objects, file, wide);
      if (bytes) return await how(bytes);
    } catch (error) {
      console.error(`door: a photo wasn't read: ${error instanceof Error ? error.name : ''}`);
    }
    lost.push(file.id);
    return null;
  };
  if (others.length === 0) {
    const flat = await made(only, ALONE, (bytes) =>
      sharp(bytes)
        .timeout({ seconds: MOST_SECONDS })
        .resize({ width: ALONE, height: ALONE, fit: 'inside', withoutEnlargement: true })
        .flatten({ background: GREY })
        .png({ compressionLevel: 1 })
        .toBuffer(),
    );
    return {
      jpeg: flat && (await small((quality) => sharp(flat).jpeg({ quality }).toBuffer())),
      lost,
    };
  }
  const cells = await Promise.all(
    files.map(async (file, i) => {
      const input = await made(file, CELL.wide, (bytes) =>
        sharp(bytes)
          .timeout({ seconds: MOST_SECONDS })
          .resize({ width: CELL.wide, height: CELL.tall, fit: 'contain', background: GREY })
          .flatten({ background: GREY })
          .png({ compressionLevel: 1 })
          .toBuffer(),
      );
      const left = GAP + (i % IN_A_ROW) * (CELL.wide + GAP);
      const top = GAP + Math.floor(i / IN_A_ROW) * (CELL.tall + GAP);
      return input ? [{ input, left, top }] : [];
    }),
  );
  const parts = cells.flat();
  if (parts.length === 0) return { jpeg: null, lost };
  const rows = Math.ceil(files.length / IN_A_ROW);
  const sheet = await sharp({
    create: {
      width: GAP + Math.min(IN_A_ROW, files.length) * (CELL.wide + GAP),
      height: GAP + rows * (CELL.tall + GAP),
      channels: 3,
      background: '#ffffff',
    },
  })
    .composite(parts)
    .png({ compressionLevel: 1 })
    .toBuffer();
  return { jpeg: await small((quality) => sharp(sheet).jpeg({ quality }).toBuffer()), lost };
}

/** Coarser until it is light enough to be handed on. */
async function small(made: (quality: number) => Promise<Buffer>): Promise<string | null> {
  for (const quality of [78, 60, 42, 25]) {
    const bytes = await made(quality);
    if (bytes.byteLength <= MOST_BYTES) return bytes.toString('base64');
  }
  return null;
}

/** The smallest one we keep that is at least this wide. */
async function bytesOf(
  objects: Objects,
  file: FileFacts,
  wide: number,
): Promise<Uint8Array | null> {
  const sizes = [...(file.sizes ?? [])].sort(([a], [b]) => a - b);
  const url = (sizes.find(([one]) => one >= wide) ?? sizes.at(-1))?.[1] ?? file.url;
  const at = /^\/files\/(f_[A-Za-z0-9]{16}\/[a-z0-9-]{1,17})$/.exec(url)?.[1];
  const read = at ? await objects.open(`studio/${at}`) : null;
  return read?.body ? new Uint8Array(await new Response(read.body).arrayBuffer()) : null;
}
