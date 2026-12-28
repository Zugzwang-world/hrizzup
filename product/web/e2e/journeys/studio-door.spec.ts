import { emptyPage, newId, type Page } from '@hrizzup/page';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { describeApiOnly, expect, test } from '../support/api-only.ts';
import { call, fetchThrough } from '../support/quiet-request.ts';
import { newRunTrader } from '../support/run.ts';
import { signedOutState } from '../support/states.ts';
import { type Engine, stagingKeys } from '../support/test-accounts.ts';

/**
 * Journey: the door for a person's own AI (docs/design/ai-door.md), on every pull request's preview, with the real Redis and database
 * and more than one function of Vercel's behind it: the knock comes in at one, the tap at another. An app that speaks as Claude does
 * gets in with the code and a tap, changes the page while its person's browser watches, takes it back, and is out when they say so.
 */

const environment = () => process.env.SCREEN_CHECK_ENVIRONMENT;
type By = { by: { name?: string } };

describeApiOnly("the door for a person's own AI", () => {
  test.skip(
    () => environment() === 'production',
    "The builder doesn't exist on production until launch",
  );
  // Writes: a check run owns what it changes and writes only through its own preview (CLAUDE.md, "How checks behave").
  test.skip(() => environment() === 'staging', 'It writes, so the checks run it on previews');

  test('lets an app in after a tap, which changes the page and takes it back', async ({
    playwright,
    baseURL,
    browserName,
  }) => {
    test.setTimeout(120_000);
    const keys = stagingKeys();
    if (!keys) throw new Error("Staging's Supabase keys are missing, so no account can sign in");
    const engine = browserName as Engine;
    const { as } = await newRunTrader(keys, playwright, baseURL, engine, 'door');
    const anyone = await playwright.request.newContext({
      // An app says who it is once, as it begins, and with this ever after.
      userAgent: 'Claude-User',
      ...(baseURL ? { baseURL } : {}),
      storageState: signedOutState(engine),
    });
    const ask = async (name: string, input: object) => {
      const { status, body } = await call(as, 'POST', `/api/studio/${name}`, input);
      expect(status, name).toBe(200);
      expect(body, name).toMatchObject({ ok: true });
      return body;
    };
    const page: Page = {
      ...emptyPage('business', 'Check run'),
      bands: [{ id: 'b_front000', room: '', way: 'one' }],
      things: [
        {
          id: 't_words000',
          band: 'b_front000',
          is: 'own/words',
          ver: 1,
          fill: { text: 'As it was' },
          look: {},
        },
      ],
    };
    const { id } = (await ask('page.start', { page })) as { id: string };
    const { code } = (await ask('ai.invite', { id, zone: 'Europe/London' })) as { code: string };
    const client = new Client({ name: 'claude-ai', version: '1.0.0' });
    await client.connect(
      new StreamableHTTPClientTransport(new URL(`${baseURL ?? ''}/api/v1/connect`), {
        fetch: fetchThrough(anyone),
      }),
    );
    const use = async (name: string, more: Record<string, unknown> = {}) => {
      const { content } = await client.callTool({ name, arguments: { code, ...more } });
      return (content as { text: string }[])[0]?.text ?? '';
    };
    const now = async () => (await ask('page.get', { id })) as { rev: number; page: Page };
    const text = async () => (await now()).page.things.find((one) => one.id === 't_words000')?.fill;

    try {
      // It knocks, and its person sees who it is and taps.
      const knock = use('open_page');
      // What goes wrong before the tap is told, not that the knock was left alone.
      knock.catch(() => undefined);
      const screen = newId('step');
      await expect
        .poll(
          async () => {
            const { here } = (await ask('steps.since', { id, rev: 0, screen })) as {
              here: { ai?: { name: string; state: string } };
            };
            return here.ai;
          },
          { timeout: 20_000, intervals: [700] },
        )
        .toMatchObject({ name: 'Claude', state: 'asks' });
      await ask('ai.let', { id, yes: true, name: 'Claude' });
      const opened = await knock;
      expect(opened).toMatch(/^You are in\. seen: \d+/);
      expect(opened).toContain('As it was');

      const { rev } = await now();
      const news = async () => (await ask('steps.since', { id, rev, screen })) as { steps: By[] };
      expect((await news()).steps).toEqual([]);
      const changed = await use('change', {
        seen: rev,
        moves: [
          { do: 'words', on: 't_words000', to: 'As it is', says: 'Said it anew' },
          { do: 'light', to: 'night', says: 'Turned the light down' },
          { do: 'fact', fact: 'hours', to: 'Tue-Sat 07:00-14:00', said: 'tuesday to saturday' },
        ],
      });
      expect(changed).toContain('3 of 3 done');
      // The browser that was told a moment ago that nothing is new has all three with its next question.
      expect((await news()).steps.map(({ by }) => by.name)).toEqual(Array(3).fill('Claude'));
      expect(await text()).toEqual({ text: 'As it is' });
      expect((await now()).page.facts.hours).toMatchObject({ zone: 'Europe/London' });

      await use('undo', { seen: (await now()).rev });
      expect(await text()).toEqual({ text: 'As it was' });

      await ask('ai.end', { id });
      expect(await use('look')).toContain("This code isn't open");
    } finally {
      await ask('ai.end', { id }).catch(() => undefined);
      await client.close().catch(() => undefined);
      await Promise.all([as.dispose(), anyone.dispose()]);
    }
  });
});
