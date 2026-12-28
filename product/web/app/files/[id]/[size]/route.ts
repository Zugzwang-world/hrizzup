import { studioEnabled } from '@/lib/env.ts';
import { mayRead } from '@/lib/studio/send-file.ts';
import { serveFile } from '@/lib/studio/serve-file.ts';

/** People's pictures, sounds and long texts, and the photographs of things (lib/studio/serve-file.ts). Not on production until launch. */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

type Where = { params: Promise<{ id: string; size: string }> };

async function answer(request: Request, where: Where, withBody: boolean): Promise<Response> {
  if (!studioEnabled()) return new Response(null, { status: 404 });
  const { id, size } = await where.params;
  return serveFile([id, size], { range: request.headers.get('range'), withBody });
}

export const GET = (request: Request, where: Where) => answer(request, where, true);
export const HEAD = (request: Request, where: Where) => answer(request, where, false);
export const OPTIONS = () => (studioEnabled() ? mayRead() : new Response(null, { status: 404 }));
