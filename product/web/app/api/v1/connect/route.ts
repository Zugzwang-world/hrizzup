import { serveDoor } from '@/lib/door/server.ts';

/**
 * Where a person's own AI comes in: Claude, ChatGPT or any app that speaks the Model Context Protocol (lib/door/server.ts). Under
 * `/api/v1/`, so staging's firewall asks no puzzle of apps that aren't browsers. Each POST is one message; GET and DELETE answer 405.
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
/** A call can wait 25 seconds for a tap. */
export const maxDuration = 60;

const serve = (request: Request) => serveDoor(request);

export {
  serve as DELETE,
  serve as GET,
  serve as OPTIONS,
  serve as PATCH,
  serve as POST,
  serve as PUT,
};
