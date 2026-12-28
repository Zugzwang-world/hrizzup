import { crossSiteWrite } from '@/lib/api/cross-site.ts';
import { studioEnabled } from '@/lib/env.ts';
import { meOf, notFound, readAtMost } from '@/lib/studio/handle.ts';
import { Refusal } from '@/lib/studio/refusal.ts';
import { studio } from '@/lib/studio/server.ts';

/** Where a browser puts a file's bytes while there is no bucket: what `files.send` answers with the stand-in, for its owner alone. */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ file: string }> },
): Promise<Response> {
  const set = studioEnabled() ? studio() : null;
  if (!set?.files || crossSiteWrite(request)) return notFound();
  try {
    const { file } = await params;
    const row = (await set.store.files.known(await meOf(request.headers, set), [file]))[file];
    if (row?.state !== 'coming') return notFound();
    const bytes = await readAtMost(request, row.bytes);
    if (bytes === null) return new Response(null, { status: 413 });
    await set.files.take(row.id, bytes);
    return new Response(null, { status: 200, headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    if (error instanceof Refusal) return notFound();
    throw error;
  }
}

export const GET = notFound;
