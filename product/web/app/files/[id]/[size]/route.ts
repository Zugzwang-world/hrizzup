import { studioEnabled } from '@/lib/env.ts';
import { mayRead, noFile, serve } from '@/lib/studio/files.ts';
import { studio } from '@/lib/studio/server.ts';

/** People's pictures and sounds, by an id nobody can guess: `/files/<id>/<size>`, kept for a year, read in pieces from anywhere. */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Where = { params: Promise<{ id: string; size: string }> };

async function open(request: Request, { params }: Where, withBody: boolean): Promise<Response> {
  if (!studioEnabled()) return new Response(null, { status: 404 });
  const { id, size } = await params;
  const file = await studio()?.files?.open(id, size);
  return file ? serve(file, request.headers.get('range'), withBody) : noFile();
}

export const GET = (request: Request, where: Where) => open(request, where, true);
export const HEAD = (request: Request, where: Where) => open(request, where, false);
export const OPTIONS = () => (studioEnabled() ? mayRead() : new Response(null, { status: 404 }));
