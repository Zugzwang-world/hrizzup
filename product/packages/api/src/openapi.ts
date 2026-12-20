import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { AnyContractRouter } from '@orpc/contract';
import { OpenAPIGenerator } from '@orpc/openapi';
import { ZodToJsonSchemaConverter } from '@orpc/zod/zod4';
import { contract } from './contract.ts';
import { isPublished, procedures } from './procedures.ts';

/**
 * The public API's OpenAPI file (PLAN.md step 3.5a), made from the contract by oRPC's own
 * generator and kept in the repository, so every change to a public call shows in its pull request:
 *
 *   pnpm --filter @hrizzup/api openapi    # rewrites openapi.json
 *
 * The tests fail when the file is stale (openapi.test.ts), and Quick checks fail a pull request
 * whose file breaks a v1 call that main's file has (.github/scripts/api_breaking.py, with oasdiff):
 * within v1, only additions.
 *
 * It holds the public calls only: never the console's (admins only), the app's own sign-in, the
 * keys' own calls (made only by someone signed in on the website, never by a bot), social's calls
 * for one's own agent, or a call whose back end isn't built yet (`isPublished`). A call
 * in beta (`beta: true` in its meta) carries `x-stability-level: beta`, which the docs show and the
 * breaking-change check leaves out.
 */
export const openapiPath = fileURLToPath(new URL('../openapi.json', import.meta.url));

export { isPublished } from './procedures.ts';

const DESCRIPTION = `Hrizzup's API for bots and AI tools, with the same calls Hrizzup's website and app use.

**This is the demo, on staging:** keys that work only here, and data that may be reset (with notice in the changelog). Production's API opens at launch.

- **Public reads need no key** (health) and are kept at the edge for a few seconds. Send them no key: a request with an \`Authorization\` header is never answered from the edge's copy.
- **Personal calls need a key:** \`Authorization: Bearer <key>\`. Make keys on the sandbox's keys page, signed in.
- **Times are ISO 8601 in UTC.**
- **Lists page one way:** \`limit\` (1 to 100, 50 by default) and \`cursor\`, the \`next\` of the page before, sent back as it came; \`next\` is null on the last page.
- **Every refusal has one format:** \`{ defined, code, status, message, data }\`; a refused input is 400 \`BAD_REQUEST\` with each problem in \`data.issues\`.
- **Limits:** 60 requests a minute from each address, 120 personal reads a minute for each key. Past one, 429 with \`Retry-After\`; the \`RateLimit-Policy\` and \`RateLimit\` headers say how much is left.
- **Versioning:** within v1, only additions: new calls, new optional inputs, new fields. Ignore fields you don't know.`;

type Json = { [key: string]: unknown };

/** What the file says of a call in beta: oasdiff, the docs and the breaking-change check read it. */
const STABILITY_KEY = 'x-stability-level';

/** The operation IDs of the published calls in beta: each call's own `operationId`, or its dotted name. */
export function betaOperations(router: object): Set<string> {
  return new Set(
    procedures(router)
      .filter(
        ([name, procedure]) =>
          isPublished(name.split('.'), procedure) && procedure['~orpc'].meta.beta === true,
      )
      .map(([name, procedure]) => procedure['~orpc'].route.operationId ?? name),
  );
}

/**
 * The OpenAPI file, as written to openapi.json: made from the contract, or from any contract given
 * (the tests' small ones).
 */
export async function renderOpenAPI(router: AnyContractRouter = contract): Promise<string> {
  const generator = new OpenAPIGenerator({ schemaConverters: [new ZodToJsonSchemaConverter()] });
  const document = await generator.generate(router, {
    info: { title: 'Hrizzup API', version: '1.0.0', description: DESCRIPTION },
    servers: [
      {
        url: 'https://staging.hrizzup.com/api/v1',
        description: 'Staging, the demo: keys that work only here, data that may be reset',
      },
    ],
    tags: [
      { name: 'public', description: 'Reads anyone may make, with no key, kept at the edge' },
      { name: 'personal', description: 'Your own account: with your API key' },
      {
        name: 'identity',
        description:
          'Your accounts and pages: signed in on the website or in the app, never with a key',
      },
    ],
    components: {
      securitySchemes: {
        apiKey: {
          type: 'http',
          scheme: 'bearer',
          description:
            "Your API key (`hz_demo_…`), from the sandbox's keys page: read-only. Shown once when made.",
        },
      },
    },
    filter: ({ contract: procedure, path }) => isPublished(path, procedure),
  });
  // Every personal call takes the key; public reads take none. A call in beta says so, by our own
  // code (never left to the generator passing an `x-` field on).
  const beta = betaOperations(router);
  const marked = new Set<string>();
  for (const item of Object.values(document.paths ?? {})) {
    for (const operation of Object.values(item ?? {})) {
      const one = operation as { operationId?: string; tags?: string[] } | undefined;
      if (one?.tags?.includes('personal')) {
        (operation as { security?: unknown }).security = [{ apiKey: [] }];
      }
      if (one?.operationId && beta.has(one.operationId)) {
        (operation as Json)[STABILITY_KEY] = 'beta';
        marked.add(one.operationId);
      }
    }
  }
  const missed = [...beta].filter((id) => !marked.has(id));
  if (missed.length > 0) throw new Error(`No operation to mark beta: ${missed.join(', ')}`);
  return `${JSON.stringify(document, null, 2)}\n`;
}

if (process.argv[1] === fileURLToPath(import.meta.url) && process.argv.includes('--write')) {
  const next = await renderOpenAPI();
  let current = '';
  try {
    current = readFileSync(openapiPath, 'utf8');
  } catch {}
  if (current === next) console.log('openapi.json is already up to date.');
  else {
    writeFileSync(openapiPath, next);
    console.log('Rewrote openapi.json from the contract.');
  }
}
