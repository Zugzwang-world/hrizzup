import { type CallToolResult, createMcpHandler, McpServer } from '@modelcontextprotocol/server';
import { currentEnvironment, studioEnabled } from '@/lib/env.ts';
import { readAtMost } from '../studio/handle.ts';
import { studio } from '../studio/server.ts';
import { YOUR_AI } from './invite.ts';
import type { Schema } from './shape.ts';
import { type Args, type Door, INSTRUCTIONS, type Said, TOOLS, use } from './tools.ts';

/**
 * The door for a person's own AI at `/api/v1/connect` (docs/design/ai-door.md, rule 7): the Model Context Protocol over HTTP, without a
 * sign-in and without a memory. What lets an AI in is the code its person gave it and their tap; so no cookie, key or other header is
 * read here, only what the app calls itself. A request is one message of at most 64 KB. Answers are text, with a picture
 * where one was asked for, and never the same thing in two forms: some apps hand their AI only one of them.
 */
const MOST_BODY = 64 * 1024;

const APPS: readonly [RegExp, string][] = [
  [/anthropic|claude/i, 'Claude'],
  [/openai|chatgpt|codex/i, 'ChatGPT'],
  [/gemini|google/i, 'Gemini'],
  [/mistral|le ?chat/i, 'Le Chat'],
  [/perplexity/i, 'Perplexity'],
  [/cursor/i, 'Cursor'],
  [/copilot|vscode|visual studio/i, 'Copilot'],
  [/grok|xai/i, 'Grok'],
];
/** What the app is called, from what it says about itself: only ever one of our own words. */
export function appOf(body: unknown, headers: Headers): string {
  const params = (body as { params?: { clientInfo?: Info; _meta?: Record<string, Info> } } | null)
    ?.params;
  const said = [
    params?._meta?.['io.modelcontextprotocol/clientInfo']?.name,
    params?.clientInfo?.name,
    headers.get('user-agent'),
  ];
  for (const one of said) {
    const name =
      typeof one === 'string' && APPS.find(([like]) => like.test(one.slice(0, 300)))?.[1];
    if (name) return name;
  }
  return YOUR_AI;
}
type Info = { name?: unknown } | undefined;

const NEVER_KEPT = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' };
const refused = (status: number, code: string, message: string): Response =>
  Response.json({ code, message }, { status, headers: NEVER_KEPT });

/** Our schemas as they are. Nothing is refused by them, so that a mistake gets a line of ours that says what to do instead. */
type Standard = Parameters<McpServer['registerTool']>[1]['inputSchema'];
const asItIs = (schema: Schema) =>
  ({
    '~standard': {
      version: 1,
      vendor: 'hrizzup',
      validate: (value: unknown) => ({ value }),
      jsonSchema: { input: () => schema, output: () => schema },
    },
  }) as unknown as Standard;

const isArgs = (said: unknown): said is Args =>
  typeof said === 'object' && said !== null && !Array.isArray(said);

function serverFor(door: Door): McpServer {
  const server = new McpServer(
    { name: 'hrizzup', title: 'Hrizzup', version: '1.0.0' },
    // What the tools are never changes while somebody listens, so nobody is kept on the line to hear that they did.
    { instructions: INSTRUCTIONS, capabilities: { tools: { listChanged: false } } },
  );
  for (const tool of TOOLS) {
    server.registerTool(
      tool.name,
      {
        title: tool.title,
        description: tool.says,
        inputSchema: asItIs(tool.input),
        annotations: {
          title: tool.title,
          readOnlyHint: tool.reads,
          destructiveHint: false,
          idempotentHint: true,
          openWorldHint: false,
        },
      },
      // biome-ignore lint/suspicious/noExplicitAny: the package reads the arguments' type from a schema we made by hand.
      (async (args: unknown, context: any): Promise<CallToolResult> => {
        const signal: AbortSignal | undefined = context?.mcpReq?.signal;
        const { text, picture, isError, how } = await use(
          tool,
          { ...door, ...(signal ? { signal } : {}) },
          isArgs(args) ? args : {},
        ).catch((error: unknown): Said => {
          console.error(
            `door: ${tool.name} failed: ${error instanceof Error ? error.name : 'unknown'}`,
          );
          if (process.env.NODE_ENV === 'development') console.error(error);
          return {
            text: "That didn't work here. The page is fine. Try again.",
            isError: true,
            how: 'broken',
          };
        });
        // Never a word of anybody's, an id or a code.
        console.info(`door: ${tool.name} ${door.app} ${how} ${Date.now() - door.began}`);
        return {
          content: [
            { type: 'text', text },
            ...(picture ? [{ type: 'image' as const, data: picture, mimeType: 'image/jpeg' }] : []),
          ],
          ...(isError ? { isError } : {}),
        };
        // biome-ignore lint/suspicious/noExplicitAny: as above.
      }) as any,
    );
  }
  return server;
}

/** What each request that is being answered brought along. */
const doors = new WeakMap<Request, Door>();
const handler = createMcpHandler(
  ({ requestInfo }) => {
    const door = requestInfo && doors.get(requestInfo);
    if (!door) throw new Error('A request without its door');
    return serverFor(door);
  },
  { legacy: 'stateless', responseMode: 'json' },
);

export async function serveDoor(request: Request, given = studioEnabled() ? studio() : null) {
  // On production there is nothing here, before anything is read.
  if (currentEnvironment() === 'production' || !studioEnabled()) {
    return refused(404, 'NOT_FOUND', 'Not found');
  }
  const began = Date.now();
  let body: unknown;
  if (request.method === 'POST') {
    const bytes = await readAtMost(request, MOST_BODY);
    if (bytes === null) return refused(413, 'PAYLOAD_TOO_LARGE', 'At most 64 KB a message');
    try {
      body = JSON.parse(new TextDecoder().decode(bytes));
    } catch {
      return refused(400, 'BAD_REQUEST', 'A message is JSON');
    }
    if (Array.isArray(body)) return refused(400, 'BAD_REQUEST', 'One message a request');
  }
  if (!given?.quick) return refused(503, 'SERVICE_UNAVAILABLE', "This isn't ready yet.");
  doors.set(request, {
    studio: { ...given, quick: given.quick },
    app: appOf(body, request.headers),
    began,
  });
  const response = await handler.fetch(
    request,
    body === undefined ? undefined : { parsedBody: body },
  );
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(NEVER_KEPT)) headers.set(name, value);
  return new Response(response.body, { status: response.status, headers });
}
