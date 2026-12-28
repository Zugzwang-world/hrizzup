import { studioEnabled } from '@/lib/env.ts';
import { photograph } from '@/lib/photographer/camera.ts';

/**
 * The trial: does a quiet browser start in a function of ours, and how long does each part take? Never merged. It says times and
 * sizes, and whether the login's bypass is there, by name only.
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 120;

const boot = Date.now();
let calls = 0;

export async function GET(request: Request) {
  if (!studioEnabled()) return new Response(null, { status: 404 });
  const { searchParams, host } = new URL(request.url);
  const of = searchParams.get('of') ?? 'eleven-left';
  const origin = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : `http://${host}`;
  calls++;
  const about = {
    call: calls,
    age: Date.now() - boot,
    region: process.env.VERCEL_REGION,
    memory: process.env.AWS_LAMBDA_FUNCTION_MEMORY_SIZE,
    bypass: Boolean(process.env.VERCEL_AUTOMATION_BYPASS_SECRET),
  };
  const began = Date.now();
  try {
    const { bytes, took } = await photograph(
      {
        at: `/trial?of=${encodeURIComponent(of)}`,
        wide: 390,
        tall: 390,
        sharp: 2,
        as: 'webp',
        clear: true,
      },
      origin,
    );
    if (searchParams.has('see')) {
      return new Response(new Uint8Array(bytes), { headers: { 'Content-Type': 'image/webp' } });
    }
    const used = Math.round(process.memoryUsage().rss / 1048576);
    return Response.json({
      ...about,
      ok: true,
      all: Date.now() - began,
      took,
      bytes: bytes.length,
      used,
    });
  } catch (error) {
    const why =
      error instanceof Error ? `${error.name}: ${error.message}`.slice(0, 600) : 'unknown';
    return Response.json({ ...about, ok: false, all: Date.now() - began, why }, { status: 500 });
  }
}
