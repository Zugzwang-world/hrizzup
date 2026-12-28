import { studioEnabled } from '@/lib/env.ts';
import { embedAnswer, embedFile, originFor } from '@/lib/studio/embed.ts';
import { mayRead } from '@/lib/studio/send-file.ts';

/** An element's files, sealed: `/embed/<site>/<element>/<version>/<path>` (docs/design/embed.md). Not on production until launch. */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

type Where = { params: Promise<{ at: string[] }> };

async function answer(request: Request, where: Where, withBody: boolean): Promise<Response> {
  if (!studioEnabled()) return new Response(null, { status: 404 });
  const { headers } = request;
  return embedAnswer(await embedFile((await where.params).at), {
    origin: originFor(headers.get('host')),
    range: headers.get('range'),
    withBody,
  });
}

export const GET = (request: Request, where: Where) => answer(request, where, true);
export const HEAD = (request: Request, where: Where) => answer(request, where, false);
export const OPTIONS = () => (studioEnabled() ? mayRead() : new Response(null, { status: 404 }));
