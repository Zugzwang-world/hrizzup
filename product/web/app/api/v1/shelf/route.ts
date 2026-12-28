import { studioEnabled } from '@/lib/env.ts';
import { takePack, wanted } from '@/lib/studio/gate.ts';

/**
 * The hash gate for the elements' files (lib/studio/gate.ts). Under `/api/v1/`, the one place where the firewall lets a sender through
 * that isn't a browser, at 60 requests a minute from one address. Not on production until launch.
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const notHere = () => new Response(null, { status: 404 });
export const POST = (request: Request) => (studioEnabled() ? takePack(request) : notHere());
export const GET = (request: Request) => (studioEnabled() ? wanted(request) : notHere());
/** No page asks from another site, so there is nothing to answer a browser that wonders. */
export const OPTIONS = notHere;
