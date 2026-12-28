import { handle, notFound } from '@/lib/studio/handle.ts';

/** The builder's own calls (`lib/studio/calls/`), beside the public API and not part of it. */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
/** Long enough to clear a page's copies again when the edge didn't take it (`lib/studio/clear.ts`). */
export const maxDuration = 300;

export async function POST(
  request: Request,
  { params }: { params: Promise<{ name: string }> },
): Promise<Response> {
  return handle(request, (await params).name);
}

export const GET = notFound;
