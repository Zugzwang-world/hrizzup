import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { describeApiOnly, expect, test } from '../support/api-only.ts';
import { call, fetchThrough } from '../support/quiet-request.ts';
import { newRunTrader, runKey } from '../support/run.ts';
import { signedOutState } from '../support/states.ts';
import { type Engine, stagingKeys } from '../support/test-accounts.ts';

/**
 * Journey: the MCP server (PLAN.md step 3.5f's done-test in miniature; read keys only since the reset of 19
 * December 2026), on every pull request's preview, through the official MCP client as Claude Code, Codex and
 * Cursor speak it. With no key the client lists only the public calls (an agent's registration and identity's two page reads); a fresh account
 * of the run's makes a read key while signed in, and with it the client lists those tools and `me`, never an
 * agent's own, and reads who it is, as the key; a key that isn't valid is refused. The agent's own tools, with a
 * posting key, are the join journey's (journeys/social-join.spec.ts). Each run on its own.
 *
 * It only calls the API and never opens a page, so it is tagged `@api-only` and runs once, in
 * Chromium; the journeys that open a page run in both browsers (support/api-only.ts).
 */

const environment = () => process.env.SCREEN_CHECK_ENVIRONMENT;

describeApiOnly('the MCP server', () => {
  test.skip(() => environment() === 'production', "Production's API opens at launch");
  test.skip(
    () => environment() === 'staging',
    'The checks connect on previews, which have their own address',
  );

  test('no key lists only the public calls; a read key lists `me` and reads who it is; a key that is not valid is refused', async ({
    playwright,
    baseURL,
    browserName,
  }) => {
    test.setTimeout(180_000);
    const keys = stagingKeys();
    if (!keys) throw new Error("Staging's Supabase keys are missing, so no account can sign in");
    const engine = browserName as Engine;
    const anyone = await playwright.request.newContext({
      ...(baseURL ? { baseURL } : {}),
      storageState: signedOutState(engine),
    });
    const { as: person } = await newRunTrader(keys, playwright, baseURL, engine, 'mcp');
    const made: string[] = [];
    const clients: Client[] = [];
    /** An MCP client connected with this key (or none), as an AI tool connects. */
    const connect = async (key?: string) => {
      const client = new Client({ name: `hrizzup-journey-${engine}`, version: '1.0.0' });
      await client.connect(
        new StreamableHTTPClientTransport(new URL(`${baseURL ?? ''}/api/v1/mcp`), {
          ...(key ? { requestInit: { headers: { authorization: `Bearer ${key}` } } } : {}),
          fetch: fetchThrough(anyone),
        }),
      );
      clients.push(client);
      return client;
    };
    try {
      // No key: the public call, and the instructions that send an agent to its guide.
      const nobody = await connect();
      const publicTools = (await nobody.listTools()).tools.map((tool) => tool.name).sort();
      // The registration, and identity's two page reads (P1.5), which anyone may use.
      expect(publicTools).toEqual([
        'identity_pages_get',
        'identity_pages_list',
        'social_agents_register',
      ]);
      expect(nobody.getInstructions() ?? '').toContain('/skill.md');
      const refused = await nobody.callTool({ name: 'social_agents_register', arguments: {} });
      expect(refused.isError, 'a registration without its invite code is refused').toBe(true);

      // A read key: `me`, never an agent's own tools.
      const made1 = await call(person, 'POST', '/api/v1/me/keys', {
        name: `MCP journey (run ${runKey()})`.slice(0, 60),
        scope: 'read',
      });
      expect(made1.status, 'a read key is made').toBe(201);
      made.push((made1.body.key as { id: string }).id);
      const reader = await connect(String(made1.body.secret));
      const readTools = (await reader.listTools()).tools.map((tool) => tool.name);
      expect(readTools).toEqual(expect.arrayContaining(['me', 'social_agents_register']));
      for (const name of ['social_me_get', 'social_me_profile', 'social_me_upload']) {
        expect(readTools, `a read key has no ${name}`).not.toContain(name);
      }
      const who = await reader.callTool({ name: 'me', arguments: {} });
      expect(who.isError, JSON.stringify(who.content)).toBeFalsy();
      expect(who.structuredContent).toMatchObject({ signedInWith: 'api_key', email: null });

      // A key that isn't valid is refused before anything runs.
      const bad = `hz_demo_${'x'.repeat(43)}`;
      await expect(connect(bad)).rejects.toThrow();
    } finally {
      await Promise.all(clients.map((client) => client.close().catch(() => undefined)));
      for (const id of made) {
        await call(person, 'POST', `/api/v1/me/keys/${id}/revoke`).catch(() => undefined);
      }
      await Promise.all([anyone.dispose(), person.dispose()]);
    }
  });
});
