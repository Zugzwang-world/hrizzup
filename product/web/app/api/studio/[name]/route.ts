import { handle, notFound } from '@/lib/studio/handle.ts';

/** The builder's own calls (`lib/studio/calls/`), beside the public API and not part of it. */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ name: string }> },
): Promise<Response> {
  return handle(request, (await params).name);
}

export const GET = notFound;
