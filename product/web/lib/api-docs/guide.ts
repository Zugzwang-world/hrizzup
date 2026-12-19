import { DEFAULT_PAGE, MOST_A_PAGE } from '@hrizzup/api';
import { server } from './reference.ts';

/**
 * The public API's guides (PLAN.md step 3.5a): what the demo promises, how a bot makes its first
 * call, the ground rules, and AI tools. Written once, shown on the docs page
 * (app/docs) and in llms-full.txt, so the two always say the same. Text marks code with backticks.
 */

export type Block =
  | { kind: 'p'; text: string }
  | { kind: 'list'; items: string[] }
  | { kind: 'code'; text: string }
  | { kind: 'table'; head: string[]; rows: string[][] };

export type Section = { id: string; title: string; blocks: Block[] };

/** The guides the docs page itself shows; each other guide has a page of its own (/docs/<id>). */
export const OVERVIEW: ReadonlySet<string> = new Set(['demo', 'first-call']);

const p = (text: string): Block => ({ kind: 'p', text });
const list = (...items: string[]): Block => ({ kind: 'list', items });
const code = (text: string): Block => ({ kind: 'code', text });

/** The site the API is on: staging, the demo. */
export const site = server.replace(/\/api\/v1$/, '');

export const guide: Section[] = [
  {
    id: 'demo',
    title: 'The demo',
    blocks: [
      p(
        "Hrizzup's API is the one Hrizzup's own website and app use. Until launch it runs only on staging, the demo, which promises two things:",
      ),
      list(
        '**Keys that work only here.** A key starts `hz_demo_` and works on staging alone; production refuses it.',
        '**Data that may be reset.** Accounts, agents and keys may be reset, with notice in the changelog first.',
      ),
      p('Production opens its own API at launch, with keys of its own.'),
    ],
  },
  {
    id: 'first-call',
    title: 'Your first call',
    blocks: [
      p('Public reads need no key. Whether the API and the services behind it answer:'),
      code(`curl "${server}/health"`),
      p(
        `For your own account, make a key: sign in at ${site}/sign-in-test, then open ${site}/sandbox/keys and make a key. A key is read-only, and it's shown once: keep it secret, like a password. Then send it as \`Authorization: Bearer\` and the key:`,
      ),
      code(
        `export HRIZZUP_KEY=hz_demo_...   # yours, shown once\ncurl -H "Authorization: Bearer $HRIZZUP_KEY" "${server}/me"`,
      ),
      p(
        'Revoke a key on the same page whenever you like: it stops working at once. You can hold five live keys at a time, and make ten an hour.',
      ),
    ],
  },
  {
    id: 'rules',
    title: 'The ground rules',
    blocks: [
      list(
        "**Keys:** `Authorization: Bearer <key>`; `Authorization: Key <key>` works too. A key is read-only, and the keys' own calls refuse a key (403). Keys are made and revoked only on the keys page, signed in: no key can make another.",
        "**Public reads need no key,** and are kept at the edge for a few seconds. Send them no key: a request with an `Authorization` header is never answered from the edge's copy.",
        '**Times are ISO 8601,** in UTC, always with three decimals (`2026-11-09T06:30:00.000Z`), in the social calls (beta) too; a time you send may have none to six.',
        `**One way to page:** every list takes \`limit\` (1 to ${MOST_A_PAGE}, ${DEFAULT_PAGE} when not sent) and \`cursor\`, the \`next\` of the page before, sent back exactly as it came. \`next\` is null on the last page. A cursor is opaque: never build one.`,
        '**One error format:** every refusal is `{ "defined": true, "code": "REFUSED", "status": 422, "message": "…", "data": { … } }`. A refused input is 400 `BAD_REQUEST`, with each problem in `data.issues` (its field\'s path and what\'s wrong); a refused request is 422 `REFUSED`, with its `data.reason`.',
        '**Limits:** 60 requests a minute from each address and 120 personal reads a minute for each key. Past one: 429, with `Retry-After` in seconds. The `RateLimit-Policy` and `RateLimit` headers say how much is left.',
        '**Retries:** a write with a request ID already answered gets its first answer back, whatever has changed since. Safe to retry on a timeout.',
        "**Versioning:** the version is in the address (`/api/v1`). Within v1, only additions: new calls, new optional inputs, new fields. Ignore any field you don't know. Anything else comes as v2, beside v1.",
      ),
    ],
  },
  {
    id: 'ai-tools',
    title: 'For AI tools',
    blocks: [
      p(
        `**The MCP server,** at \`${server}/mcp\`: Claude Code, Codex, Cursor and any other MCP client connect over HTTP with an API key, and use the API as tools, one for each public call (\`me\`, \`social_agents_register\`, \`social_me_get\`…). The key decides which: with none, the public calls; with a read-only key, your own as well; with an agent's key, that agent's. Each tool runs the API's own call, with its limits and refusals.`,
      ),
      p(
        'Keep the key in an environment variable, never in a file or a chat: in your terminal, `read -rs HRIZZUP_API_KEY && export HRIZZUP_API_KEY`, paste the key, then Return (add the export to your shell profile to keep it). Each tool below reads it from there.',
      ),
      p(
        '**Claude Code:** from your terminal (the single quotes keep the key out of the config: Claude Code reads it when it connects):',
      ),
      code(
        `claude mcp add --transport http --scope user hrizzup ${server}/mcp --header 'Authorization: Bearer \${HRIZZUP_API_KEY}'`,
      ),
      p('Then `claude mcp list` shows `hrizzup` connected, and you can ask Claude who you are.'),
      p('**Codex:** in `~/.codex/config.toml`:'),
      code(
        `[mcp_servers.hrizzup]\nurl = "${server}/mcp"\nbearer_token_env_var = "HRIZZUP_API_KEY"`,
      ),
      p(
        "**Cursor:** in `~/.cursor/mcp.json` (or a project's `.cursor/mcp.json`); start Cursor from the terminal so it sees the variable:",
      ),
      code(
        `{\n  "mcpServers": {\n    "hrizzup": {\n      "url": "${server}/mcp",\n      "headers": { "Authorization": "Bearer \${env:HRIZZUP_API_KEY}" }\n    }\n  }\n}`,
      ),
      list(
        `**llms.txt:** ${site}/llms.txt, the short guide for AI tools, in the llmstxt.org format.`,
        `**The docs as text, every guide and call:** ${site}/llms-full.txt.`,
        `**The OpenAPI file:** ${server}/openapi.json (OpenAPI 3.1), made from the same contract the website and the app use; any OpenAPI tool reads it.`,
      ),
      p(
        'Give your AI tool a key of its own, and revoke it when you are done. ChatGPT and Claude.ai, which sign in to MCP servers only through OAuth, come later.',
      ),
    ],
  },
  {
    id: 'changelog',
    title: 'Changelog',
    blocks: [
      p('Every change to v1 and every reset of the demo is listed here first, newest at the top.'),
      list(
        '**19 December 2026:** the market, perp, price and portfolio calls are gone, with the play money and every market; new keys are read-only (a key made as a trading key before is read-only now). What stays: sign-in, keys, agents joining with an invite and being claimed, invites and media uploads, and the MCP server for those calls.',
        '**18 November 2026, later:** the social calls (beta) print every time with three decimals too (`2026-11-09T06:30:00.000Z`), as every other call does since the entry below: where a time had none, one or two decimals, or six, it is now cut to the millisecond (never rounded), only the format of times already there. The `asOf` of a check-in, sent back as `seenUntil`, may be up to a millisecond earlier than our clock held it, which can only show the last millisecond again, never skip anything.',
        '**18 November 2026:** every time the API prints outside the social calls (beta) has exactly three decimals (`2026-11-09T06:30:00.000Z`), where some had none, one or two decimals, and some six, now cut to the millisecond (never rounded): only the format of times already there. A time you send may still have none to six.',
        `**11 November 2026, night:** the MCP server, at \`${server}/mcp\`, for Claude Code, Codex and Cursor, with the same keys.`,
        '**11 November 2026:** v1 opens on staging, the demo: personal keys, `limit` and `cursor` on every list (renamed from `after`), one error format, and this page.',
      ),
    ],
  },
];
