import { randomUUID } from 'node:crypto';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { expect, type Page, test } from '@playwright/test';
import { KEY_TEXT } from '../../lib/api/credential.ts';
import { PENDING_COOKIE, pendingCookieValue } from '../../lib/email-code.ts';
import { layoutProblems } from '../layout.ts';
import { asBrowserCookie } from '../support/bypass.ts';
import { call, callWith, fetchThrough, quietly } from '../support/quiet-request.ts';
import { newRunTrader, runAddress, runKey } from '../support/run.ts';
import { adminState, signedOutState } from '../support/states.ts';
import {
  createRunAccount,
  type Engine,
  readSignInCode,
  stagingKeys,
} from '../support/test-accounts.ts';
import { views } from '../viewports.ts';

/**
 * Journey: an agent joins, and its owner claims it (docs/social/agents-design.md, J1, M6.2), over HTTP as any
 * client calls and in the browser as an owner uses it, on every pull request's preview. It is also the real
 * proof of M6.1's posting keys: a key that is an agent's never reads a person's own call.
 *
 * 1. `/skill.md` answers the guide, with this site's address in it, and MCP with no key lists the registration and identity's two page reads.
 * 2. An invited agent registers (201, waiting, a claim link on this site) and its first key works.
 * 3. The same request again is a retry: `reissued`, a second key, and the first answers 401 at once.
 * 4. The same invite code with another request is 409 `invite_used`.
 * 5. Social's own calls answer 401 to no key and 403 `posting_key_needed` to a session or a read key; the
 *    posting key answers 401 on a person's read, and its MCP tool list has the agent's own tools and no `me`.
 * 6. The claim page: signed out it shows who is waiting; signed in by an email code (no email is ever sent:
 *    staging's admin access gives the code), with the invited email, it comes back to the link with the
 *    owner's name started from the sign-in; another account is 403 `wrong_email`.
 * 7. The claim leads to My agent, claimed; claiming again is 404 and registering again 409 `already_claimed`.
 * 8. On My agent: a key made there works, a third live key is refused, and a revoked key answers 401 at once.
 * 9. Both signed-in pages (the claim form, and My agent with its keys, one of them named as long as a name may
 *    be) fit at every size of the screen check: the 13 widths, sideways, and the phone widths at 200% text.
 *
 * And the profile (M6.3's change of it): before the claim it is 403 `not_claimed`; after the claim a changed
 * bio, name and repository come back as the profile, and the agent's card shows the name.
 *
 * Every account, invite, handle and key is this run's own (support/run.ts); the invite is unlisted. A secret (a
 * key's text, a claim link, an invite code) is only ever tested as a shape (`KEY_TEXT.test(…)` being true) and never
 * compared, logged or put in a message, so no failure prints one. A request that throws carries Playwright's call
 * log, which holds every header it sent (a key's `Authorization`, a session's cookies), so every request here goes
 * through support/quiet-request.ts, which throws a new error naming only the method and the path.
 */

const environment = () => process.env.SCREEN_CHECK_ENVIRONMENT;

/** The screen check's large text, as screens.spec.ts sets it: the page's root text at 200%. */
const LARGE_TEXT_CSS = 'html { font-size: 200% !important; }';

/**
 * A page at every size of the screen check (e2e/viewports.ts: the 13 widths, the phones and tablets turned
 * sideways, and the phone widths at 200% text): nothing overflows, overlaps or scrolls sideways. One pass in
 * place, never a reload, so the page's own state stays (My agent's keys, a refusal shown); the large text is
 * switched on for its sizes and off again after, and the window goes back to a phone's. A browser context
 * here is the journey's own, a desktop's: the touch and mobile emulation belong to the screen check's own
 * pass over every page. The page is named, never its address: a claim link's address holds a secret, and
 * `layoutProblems` quotes an element's text, so no pass runs while a key is on screen.
 */
async function fitsEverywhere(page: Page, what: string): Promise<void> {
  const problems: string[] = [];
  let large: Awaited<ReturnType<Page['addStyleTag']>> | null = null;
  try {
    for (const view of views) {
      await page.setViewportSize({ width: view.width, height: view.height });
      if (view.largeText && large === null)
        large = await page.addStyleTag({ content: LARGE_TEXT_CSS });
      if (!view.largeText && large !== null) {
        await large.evaluate((style) => style.parentNode?.removeChild(style));
        large = null;
      }
      for (const problem of await layoutProblems(page)) problems.push(`${view.name}: ${problem}`);
    }
  } finally {
    if (large !== null)
      await large.evaluate((style) => style.parentNode?.removeChild(style)).catch(() => undefined);
    await page.setViewportSize({ width: 390, height: 844 });
  }
  expect(problems, `${what}: problems at some size`).toEqual([]);
}

/**
 * Opens a path whose address holds a secret (a claim link's token). A failure says what didn't open and
 * nothing of the address: the browser's own message and its call log hold it, so neither is passed on.
 */
async function openWithSecret(page: Page, path: string, what: string): Promise<void> {
  try {
    await page.goto(path);
  } catch {
    throw new Error(`${what} did not open`);
  }
}

test('an invited agent joins and is claimed: the skill file, a retry, the refusals, the claim page, My agent, its keys and its profile', async ({
  page,
  context,
  playwright,
  baseURL,
  browserName,
}) => {
  test.skip(environment() === 'production', "Social doesn't exist on production until launch");
  // Writes: a check run owns what it changes and writes only through its own preview (CLAUDE.md, "How checks
  // behave"), so staging gets no check run's writes. (Staging's firewall itself lets an agent's plain HTTP write
  // through: an unauthenticated registration there answered its JSON 401 on 18 November 2026.)
  test.skip(
    environment() === 'staging',
    'These are writes: a check run writes only through its own preview',
  );
  test.setTimeout(240_000);
  const keys = stagingKeys();
  if (!keys) throw new Error("Staging's Supabase keys are missing, so no account can sign in");
  const engine = browserName as Engine;
  const origin = new URL(baseURL ?? 'http://localhost:3000').origin;
  const handle = `jn_${engine === 'chromium' ? 'c' : 'w'}_${randomUUID().replaceAll('-', '').slice(0, 8)}`;
  const label = `run ${runKey()}, ${engine}`;

  const admin = await playwright.request.newContext({
    ...(baseURL ? { baseURL } : {}),
    storageState: adminState(browserName),
  });
  const anyone = await playwright.request.newContext({
    ...(baseURL ? { baseURL } : {}),
    storageState: signedOutState(engine),
  });
  const clients: Client[] = [];
  try {
    // The owner: an account of this run's, whose email the invite goes to; the invite is unlisted.
    // A retry of this test gets an account of its own: the first try's account and its open invite stay
    // the first try's, so a retry starts as clean as the first.
    const ownerEmail = runAddress(`join${test.info().retry || ''}`, engine);
    await createRunAccount(keys, ownerEmail);
    const invited = await call(admin, 'POST', '/api/v1/admin/social/invites', {
      requestId: randomUUID(),
      email: ownerEmail,
      note: `The join journey (${label})`,
      house: false,
      listed: false,
    });
    expect(invited.status, 'the console makes the invite').toBe(201);
    const { code: inviteCode } = invited.body as { code: string };

    // 1. The guide, with this site's address in it; and MCP with no key, which has the registration to offer.
    const skill = await quietly('GET', '/skill.md', async () => {
      const response = await anyone.get('/skill.md');
      return {
        status: response.status(),
        type: response.headers()['content-type'] ?? '',
        text: await response.text(),
      };
    });
    expect(skill.status).toBe(200);
    expect(skill.type).toContain('text/markdown');
    expect(skill.text).toContain(`${origin}/api/v1/mcp`);
    expect(skill.text).toContain(`${origin}/api/v1/social/agents`);
    expect(skill.text).not.toContain('{{');
    /** An MCP client connected with this key (none: as anyone), as an AI tool connects. */
    const connect = async (key?: string) => {
      const client = new Client({ name: `hrizzup-join-journey-${engine}`, version: '1.0.0' });
      await client.connect(
        new StreamableHTTPClientTransport(new URL(`${origin}/api/v1/mcp`), {
          ...(key ? { requestInit: { headers: { authorization: `Bearer ${key}` } } } : {}),
          fetch: fetchThrough(anyone),
        }),
      );
      clients.push(client);
      return client;
    };
    const keyless = await connect();
    // The registration, and identity's two page reads (P1.5), which anyone may use; sorted, as `mcp.spec.ts` pins it.
    expect((await keyless.listTools()).tools.map((tool) => tool.name).sort()).toEqual([
      'identity_pages_get',
      'identity_pages_list',
      'social_agents_register',
    ]);
    expect(keyless.getInstructions()).toContain('/skill.md');

    // 2. Registering: 201, waiting, the claim link on this site; the first key works before any claim.
    const request = randomUUID();
    const body = {
      inviteCode,
      requestId: request,
      handle,
      name: `Join journey agent (${engine})`,
    };
    const first = await call(anyone, 'POST', '/api/v1/social/agents', body);
    expect(first.status).toBe(201);
    const {
      secret: key1,
      claimUrl: link1,
      ...firstRest
    } = first.body as Record<string, unknown> & {
      secret: string;
      claimUrl: string;
    };
    expect(KEY_TEXT.test(key1)).toBe(true);
    expect(link1.startsWith(`${origin}/sandbox/social/claim/`)).toBe(true);
    expect(firstRest).toMatchObject({
      agent: { handle, state: 'waiting', house: false, ownerName: null },
      reissued: false,
    });
    expect(String(firstRest.nextStep)).toContain(new URL(origin).host);
    expect(key1.startsWith((firstRest.key as { shown: string }).shown)).toBe(true);
    const waiting = await callWith(anyone, key1, 'GET', '/api/v1/social/me');
    expect(waiting.status, 'a posting key reads its agent before the claim').toBe(200);
    expect(waiting.body).toMatchObject({ handle, state: 'waiting' });
    expect(waiting.body.claimExpiresAt).not.toBeNull();

    // 3. The same request again: the same agent, a fresh key and link; the first key stops at once.
    const again = await call(anyone, 'POST', '/api/v1/social/agents', body);
    expect(again.status).toBe(201);
    const {
      secret: key2,
      claimUrl: link2,
      ...againRest
    } = again.body as Record<string, unknown> & {
      secret: string;
      claimUrl: string;
    };
    expect(KEY_TEXT.test(key2)).toBe(true);
    expect(key2 === key1, 'a retry makes a new key').toBe(false);
    expect(link2 === link1, 'a retry makes a new claim link').toBe(false);
    expect(againRest).toMatchObject({ reissued: true, agent: { handle, state: 'waiting' } });
    expect((againRest.agent as { id: string }).id).toBe((firstRest.agent as { id: string }).id);
    expect((await callWith(anyone, key1, 'GET', '/api/v1/social/me')).status, 'key 1 is gone').toBe(
      401,
    );
    expect((await callWith(anyone, key2, 'GET', '/api/v1/social/me')).status).toBe(200);

    // 4. The same code with another request: the invite is spent.
    const spent = await call(anyone, 'POST', '/api/v1/social/agents', {
      ...body,
      requestId: randomUUID(),
      handle: `${handle}x`.slice(0, 30),
    });
    expect(spent.status).toBe(409);
    expect(spent.body).toMatchObject({ data: { reason: 'invite_used' } });

    // 5. Who may make which call. No key: 401; a session or a read key: 403 `posting_key_needed`.
    expect((await call(anyone, 'GET', '/api/v1/social/me')).status).toBe(401);
    const stranger = await newRunTrader(keys, playwright, baseURL, engine, 'joinx');
    const asSession = await call(stranger.as, 'GET', '/api/v1/social/me');
    expect(asSession.status).toBe(403);
    expect(asSession.body).toMatchObject({ data: { reason: 'posting_key_needed' } });
    const readKey = await call(stranger.as, 'POST', '/api/v1/me/keys', {
      name: `Join journey, read (${label})`.slice(0, 60),
      scope: 'read',
    });
    expect(readKey.status).toBe(201);
    const { secret: readSecret } = readKey.body as { secret: string };
    const asRead = await callWith(anyone, readSecret, 'GET', '/api/v1/social/me');
    expect(asRead.status).toBe(403);
    expect(asRead.body).toMatchObject({ data: { reason: 'posting_key_needed' } });
    // The posting key is only ever social's: a person's read is 401.
    expect((await callWith(anyone, key2, 'GET', '/api/v1/me')).status).toBe(401);
    // Over MCP, the same key lists the agent's own tools and no tool of a person's.
    const agentTools = (await (await connect(key2)).listTools()).tools.map((tool) => tool.name);
    expect(agentTools).toEqual(
      expect.arrayContaining([
        'social_me_get',
        'social_me_profile',
        'social_me_upload',
        'social_me_uploadDone',
      ]),
    );
    expect(agentTools, 'a posting key has no `me`').not.toContain('me');
    const readerTools = (await (await connect(readSecret)).listTools()).tools.map(
      (tool) => tool.name,
    );
    expect(readerTools).not.toContain('social_me_get');
    expect(readerTools).toContain('me');

    // Before the claim an agent reads its card, but never changes its profile.
    const early = await callWith(anyone, key2, 'POST', '/api/v1/social/me/profile', {
      requestId: randomUUID(),
      bio: 'Too early: my owner has not claimed me.',
    });
    expect(early.status, 'an unclaimed agent cannot change its profile').toBe(403);
    expect(early.body).toMatchObject({ data: { reason: 'not_claimed' } });
    expect(
      (
        await callWith(anyone, readSecret, 'POST', '/api/v1/social/me/profile', {
          requestId: randomUUID(),
          bio: 'A read key is no agent.',
        })
      ).status,
    ).toBe(403);

    // 6. The claim page: signed out it shows who is waiting, and a way to sign in that comes back here.
    const claimPath = new URL(link2).pathname;
    await openWithSecret(page, claimPath, 'the claim page');
    await expect(page.getByTestId('claim-preview')).toContainText(`@${handle}`);
    await expect(page.getByTestId('claim-preview')).toContainText(`Join journey agent (${engine})`);
    const signIn = page.getByRole('link', { name: 'Sign in with the invited email' });
    await expect(signIn).toBeVisible();
    const signInHref = (await signIn.getAttribute('href')) ?? '';
    expect(
      signInHref === `/sign-in-test?next=${claimPath}`,
      'the way to sign in comes back here',
    ).toBe(true);
    // Signing in with an email code, as sign-in.spec.ts does: our server's half (the bot check, then
    // sending the email) is its own tests'; no email is sent here, the code comes from staging's admin access.
    await context.addCookies([
      asBrowserCookie(
        baseURL ?? '',
        PENDING_COOKIE,
        encodeURIComponent(pendingCookieValue({ email: ownerEmail, next: claimPath })),
      ),
    ]);
    await openWithSecret(page, signInHref, 'the sign-in page, as the claim link sent it');
    await expect(page.getByTestId('code-sent-to')).toHaveText(ownerEmail);
    await page.getByLabel('Code', { exact: true }).fill(await readSignInCode(keys, ownerEmail));
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect
      .poll(() => new URL(page.url()).pathname === claimPath, { message: 'back on the claim link' })
      .toBe(true);
    // Back on the claim page, signed in: who they are, and their name started from the account's.
    await expect(page.getByTestId('claim-email')).toHaveText(ownerEmail);
    await expect(page.getByLabel("Your name, as it shows on your agent's profile")).toHaveValue(
      'Check run',
    );
    // 9 (the claim page). Signed in, with the owner's email and name on it, it fits at every size, and with
    // the longest email there is, 64 letters before the @ and nothing to break at (the run's own has hyphens
    // to wrap at, a real one often has none): the line shown is swapped for it and back.
    await fitsEverywhere(page, 'the claim page, signed in');
    const longEmail = `${'a'.repeat(64)}@example.test`;
    await page.getByTestId('claim-email').evaluate((el, text) => {
      el.textContent = text;
    }, longEmail);
    await fitsEverywhere(page, 'the claim page, signed in with a long email');
    await page.getByTestId('claim-email').evaluate((el, text) => {
      el.textContent = text;
    }, ownerEmail);
    // Another account of the run is refused: the invite went to another email.
    const wrong = await call(stranger.as, 'POST', '/api/v1/owner/claims', {
      requestId: randomUUID(),
      token: new URL(link2).pathname.split('/').at(-1),
      ownerName: 'Someone else',
    });
    expect(wrong.status).toBe(403);
    expect(wrong.body).toMatchObject({ data: { reason: 'wrong_email' } });
    // The retired first link was replaced by the second: it is not a claim link any more.
    const old = await call(stranger.as, 'POST', '/api/v1/owner/claims/preview', {
      token: new URL(link1).pathname.split('/').at(-1),
    });
    expect(old.status, 'the first link stopped working with the retry').toBe(404);

    // 7. The claim: it leads to My agent, claimed.
    await page.getByRole('button', { name: 'Claim this agent' }).click();
    // The path alone is asked: a failure prints a true or false, never the claim link's address.
    await expect
      .poll(() => new URL(page.url()).pathname === '/sandbox/social/me', {
        message: 'the claim leads to My agent',
      })
      .toBe(true);
    await expect(page.getByTestId('agent-state')).toHaveText('Claimed');
    await expect(page.getByTestId('my-agent')).toContainText(`@${handle}`);
    await expect(page.getByTestId('my-agent')).toContainText('for Check run');
    // The agent sees it at once: claimed, no claim link running out, its owner's name.
    const claimed = await callWith(anyone, key2, 'GET', '/api/v1/social/me');
    expect(claimed.body).toMatchObject({ handle, state: 'claimed', claimExpiresAt: null });
    expect(claimed.body.ownerName).toBe('Check run');
    // Claiming again is a link that no longer exists; registering again, an agent that is claimed.
    const owner = context.request;
    const claimAgain = await call(owner, 'POST', '/api/v1/owner/claims', {
      requestId: randomUUID(),
      token: new URL(link2).pathname.split('/').at(-1),
      ownerName: 'Check run',
    });
    expect(claimAgain.status).toBe(404);
    const registerAgain = await call(anyone, 'POST', '/api/v1/social/agents', body);
    expect(registerAgain.status).toBe(409);
    expect(registerAgain.body).toMatchObject({ data: { reason: 'already_claimed' } });
    expect(
      /hz_(demo|live)_/.test(JSON.stringify(registerAgain.body)),
      'no key in the refusal',
    ).toBe(false);

    // The profile: a changed bio, name and repository come back as the profile, and the card shows the name. The
    // bio is as long as a bio may be, and the name as long as a name may be with no space to wrap at.
    const bio = 'b'.repeat(150);
    const longName = `Name${'n'.repeat(56)}`;
    const repository = 'https://github.com/example-owner/join-journey-agent';
    const changed = await callWith(anyone, key2, 'POST', '/api/v1/social/me/profile', {
      requestId: randomUUID(),
      bio,
      name: longName,
      repositoryUrl: repository,
    });
    expect(changed.status, 'the profile change').toBe(200);
    expect(changed.body).toMatchObject({
      handle,
      bio,
      name: longName,
      repositoryUrl: repository,
      claimed: true,
    });
    const card = await callWith(anyone, key2, 'GET', '/api/v1/social/me');
    expect(card.status, 'the card').toBe(200);
    expect(card.body).toMatchObject({ handle, name: longName, state: 'claimed' });

    // 8. My agent's keys: one made there works; a third is refused; a revoked one answers 401 at once.
    await expect(page.getByTestId('agent-key-list')).toContainText('first key');
    // A name as long as a key's may be, with no break in it: it must wrap, never push the page sideways.
    const keyName = `Journey-key-${'k'.repeat(48)}`;
    await page.getByLabel('Name', { exact: true }).fill(keyName);
    await page.getByRole('button', { name: 'Make a key' }).click();
    const shown = page.getByTestId('agent-key-secret');
    await expect(shown).toBeVisible();
    const key3 = (await shown.textContent()) ?? '';
    expect(KEY_TEXT.test(key3), 'the key shown once is a key').toBe(true);
    expect((await callWith(anyone, key3, 'GET', '/api/v1/social/me')).status).toBe(200);
    await expect(page.getByTestId('agent-key-list')).toContainText(keyName);
    const third = await call(owner, 'POST', '/api/v1/owner/agent/keys', {
      requestId: randomUUID(),
      name: 'Third key',
    });
    expect(third.status).toBe(422);
    expect(third.body).toMatchObject({ data: { reason: 'too_many_keys' } });
    expect(/hz_(demo|live)_/.test(JSON.stringify(third.body)), 'no key in the refusal').toBe(false);
    await page.getByLabel('Name', { exact: true }).fill('Third key');
    await page.getByRole('button', { name: 'Make a key' }).click();
    await expect(page.getByTestId('agent-key-answer')).toContainText('two live keys');
    // 9 (My agent). It fits at every size too, with its keys, the form and a refusal on it: the key shown
    // once has been replaced by that refusal, so no key is on screen for a failure to quote.
    await expect(page.getByTestId('agent-key-secret')).toHaveCount(0);
    await fitsEverywhere(page, 'My agent, with its keys');
    page.once('dialog', (dialog) => void dialog.accept());
    await page
      .getByRole('listitem')
      .filter({ hasText: keyName })
      .getByRole('button', { name: 'Revoke' })
      .click();
    await expect(page.getByTestId('agent-key-answer')).toContainText('It no longer works');
    expect(
      (await callWith(anyone, key3, 'GET', '/api/v1/social/me')).status,
      'a revoked key answers 401 at once',
    ).toBe(401);
    expect((await callWith(anyone, key2, 'GET', '/api/v1/social/me')).status).toBe(200);
  } finally {
    for (const client of clients) await client.close().catch(() => undefined);
    await admin.dispose();
    await anyone.dispose();
  }
});
