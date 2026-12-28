import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { lentFile } from '@/examples/lent.ts';
import { pictures } from '@/examples/pictures.ts';
import { sounds } from '@/examples/sounds.ts';
import { studioEnabled } from '@/lib/env.ts';
import { pieceFrom } from '@/lib/social/media/piece.ts';
import { mayRead, noFile, sendFile } from '@/lib/studio/send-file.ts';

/** The pictures and the sound the example pages give to their elements (`examples/lent.ts`). Not on production until launch. */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const files = [...Object.values(pictures), ...Object.values(sounds)];

type Where = { params: Promise<{ name: string }> };

async function answer(request: Request, where: Where, withBody: boolean): Promise<Response> {
  const { name } = await where.params;
  // Only what an example has, in the very form this build gave it: the name on the disk is ours, never the one asked for.
  const file = studioEnabled() ? lentFile(name, files) : null;
  if (!file) return noFile();
  const bytes = new Uint8Array(await readFile(join(process.cwd(), 'examples', file.path)));
  const read = pieceFrom(bytes.length, file.type, request.headers.get('range'), (from, to) =>
    new Blob([bytes.slice(from, to + 1)]).stream(),
  );
  return sendFile(withBody ? read : { ...read, body: null }, { type: file.type, tag: 'examples' });
}

export const GET = (request: Request, where: Where) => answer(request, where, true);
export const HEAD = (request: Request, where: Where) => answer(request, where, false);
export const OPTIONS = () => (studioEnabled() ? mayRead() : new Response(null, { status: 404 }));
