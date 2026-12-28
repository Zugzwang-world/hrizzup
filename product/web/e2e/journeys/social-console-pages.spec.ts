import { type APIRequestContext, type Browser, expect, type Page, test } from '@playwright/test';
import { NO_SUCH_PAGE } from '../../lib/routing/no-such-page.ts';
import { layoutProblems } from '../layout.ts';
import { consoleSocialPages } from '../pages/social/console.ts';
import { studioFPages } from '../pages/studio-f.ts';
import { quiet } from '../support/quiet-request.ts';
import { runKey } from '../support/run.ts';
import { adminState, signedInState, signedOutState } from '../support/states.ts';
import { phone } from './phone.ts';

/**
 * Journey: the console's pages for the agent beta (docs/social/build.md, section 7.10; R5's M4), at a phone size, in
 * Chromium and WebKit, driven through the pages as the founder would.
 * - Anyone but an admin, signed in or not, gets "not found" for every page of it: the site's own page, 404, and
 *   byte for byte (body and headers) what an address the site doesn't have gets, for a page's GET and for a forged
 *   server-action POST to it, so nothing tells a stranger the console is there.
 * - An admin makes an unlisted invite through the page, reads the ready message (it holds the code, the email and
 *   staging's `/skill.md`), copies it (or is told in a line that the browser refused), is told a second invite for
 *   the same email is refused with that invite's revoke control beside, and revokes the first through its row.
 * - The agents page opens and shows its forms. Nothing is saved there: the agents are real people's.
 * Each run's records carry its key and are unlisted. Where a check could print what a
 * page shows (an invite's code, an email), it compares as a boolean first, so a failure names no secret and no
 * address. No screenshot is taken and no layout check prints text of a list that holds real people.
 */
test.use(phone);

const onProduction = () => process.env.SCREEN_CHECK_ENVIRONMENT === 'production';

/** Staging's address, which every ready message names, whichever environment made the invite (it uses staging's database). */
const SKILL = 'https://staging.hrizzup.com/skill.md';
const CODE = /^hz-[0-9a-hjkmnp-tv-z]{4}(-[0-9a-hjkmnp-tv-z]{4}){3}$/;

async function asAdmin(browser: Browser, browserName: string): Promise<Page> {
  const context = await browser.newContext({ ...phone, storageState: adminState(browserName) });
  return context.newPage();
}

test('anyone but an admin, signed in or not, finds none of the social console', async ({
  page,
  browser,
  browserName,
}) => {
  // The console's own page, its two pages for the beta and the brain's.
  const paths = ['/console', ...[...consoleSocialPages, ...studioFPages].map(({ path }) => path)];
  expect(paths.length).toBe(4);
  for (const path of paths) {
    const visitor = await page.goto(path);
    expect(visitor?.status(), `${path}, signed out`).toBe(404);
    await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
  }
  test.skip(onProduction(), 'No test accounts on production');
  const context = await browser.newContext({ ...phone, storageState: signedInState(browserName) });
  const member = await context.newPage();
  for (const path of paths) {
    const answer = await member.goto(path);
    expect(answer?.status(), `${path}, signed in but not an admin`).toBe(404);
    await expect(member.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
  }
  await context.close();
});

/**
 * Headers that differ from one answer to the next by their nature: the time, the request's ID, and
 * which of Vercel's edge copies of the file answered (each keeps its own `last-modified`; the
 * content's own `etag` is the same, and is compared).
 */
const PER_ANSWER = new Set([
  'date',
  'age',
  'last-modified',
  'x-vercel-id',
  'x-vercel-cache',
  'connection',
  'keep-alive',
]);

/** An answer as a stranger can compare it: its status, its body, and its headers. */
async function answer(
  as: APIRequestContext,
  method: 'GET' | 'POST',
  path: string,
): Promise<{ status: number; text: string; headers: Record<string, string> }> {
  // A form's post, as the console's forms send one (a server action), naming an action that
  // doesn't exist: what a stranger trying the forms could send.
  const form = {
    headers: {
      'next-action': '7f00000000000000000000000000000000000000aa',
      'content-type': 'text/plain;charset=UTF-8',
      accept: 'text/x-component',
    },
    data: '[]',
  };
  const response = await quiet(as).fetch(path, {
    method,
    maxRedirects: 0,
    ...(method === 'POST' ? form : {}),
  });
  return {
    status: response.status(),
    text: await response.text(),
    headers: Object.fromEntries(
      Object.entries(response.headers()).filter(([name]) => !PER_ANSWER.has(name)),
    ),
  };
}

test("the console's pages answer anyone but an admin exactly as an address the site doesn't have", async ({
  playwright,
  baseURL,
  browserName,
}) => {
  const base = baseURL ? { baseURL } : {};
  const signedOut = await playwright.request.newContext({
    ...base,
    storageState: signedOutState(browserName),
  });
  const strangers: { who: string; as: APIRequestContext }[] = [
    { who: 'signed out', as: signedOut },
  ];
  const contexts = [signedOut];
  if (!onProduction()) {
    const signedInStranger = await playwright.request.newContext({
      ...base,
      storageState: signedInState(browserName),
    });
    contexts.push(signedInStranger);
    strangers.push({ who: 'signed in, not an admin', as: signedInStranger });
  }
  // The console's own page, its two pages for the beta and the brain's.
  const pages = ['/console', ...[...consoleSocialPages, ...studioFPages].map(({ path }) => path)];
  expect(pages.length).toBe(4);
  try {
    for (const method of ['GET', 'POST'] as const) {
      // Not a page of the site at all: what every stranger must get, to the byte.
      const unknown = await answer(signedOut, method, '/this-page-does-not-exist');
      if (method === 'GET') {
        expect(unknown.status).toBe(404);
        // The site's "not found" page, rendered on the server: the page itself is in the answer,
        // not an empty one the phone must build with JavaScript.
        expect(unknown.text).toContain('Page not found');
        expect(unknown.text).not.toContain('__next_error__');
      }
      for (const { who, as } of strangers) {
        for (const path of pages) {
          const what = `${who}: ${method} ${path}`;
          const got = await answer(as, method, path);
          expect(got.status, what).toBe(unknown.status);
          expect(got.text, what).toBe(unknown.text);
          if (process.env.SCREEN_CHECK_ENVIRONMENT === 'development') {
            // Next.js's own server on this Mac says the proxy handed the request on (Vercel, where
            // the checks run, doesn't): only that, naming nothing but the address with no page.
            expect(got.headers['x-middleware-rewrite'], what).toBe(NO_SUCH_PAGE);
            delete got.headers['x-middleware-rewrite'];
          }
          expect(got.headers, what).toEqual(unknown.headers);
        }
      }
    }
  } finally {
    await Promise.all(contexts.map((context) => context.dispose()));
  }
});

test('an admin makes an invite, copies its ready message and revokes it', async ({
  browser,
  browserName,
}) => {
  test.skip(onProduction(), "The console doesn't exist on production until launch");
  const page = await asAdmin(browser, browserName);
  // A retry of this test (the Screen check retries once in GitHub) gets a name of its own: the first try may have made the invite.
  const attempt = test.info().retry ? `-retry${test.info().retry}` : '';
  const email = `social-console-${runKey()}-${browserName}${attempt}@journey.test`;

  await page.goto('/console');
  await expect(page.getByRole('heading', { level: 1, name: 'Console' })).toBeVisible();
  await page.getByRole('link', { name: 'Invites', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Invites' })).toBeVisible();

  // The choice of listed has no default: nothing of it is chosen until it is chosen.
  await expect(page.getByRole('radio', { name: /^Listed/ })).not.toBeChecked();
  await expect(page.getByRole('radio', { name: /^Unlisted/ })).not.toBeChecked();

  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Note (optional)').fill('A test invite of the console journey');
  await page.getByRole('radio', { name: /^Unlisted/ }).check();
  await page.getByRole('button', { name: 'Make the invite' }).click();

  const made = page.getByTestId('invite-made');
  await expect(made).toBeVisible();
  const message = await made.getByTestId('invite-message').inputValue();
  const code = (await made.getByTestId('invite-code').textContent())?.trim() ?? '';
  // Booleans, so a failure prints no code and no address.
  expect(CODE.test(code), 'the code has the shape of an invite code').toBe(true);
  expect(message.includes(code), 'the message holds the code').toBe(true);
  expect(message.includes(email), 'the message holds the email').toBe(true);
  expect(message.includes(SKILL), "the message names staging's skill.md").toBe(true);
  await expect(made.getByTestId('invite-message')).toHaveAttribute('readonly', '');

  // The copy button says what happened: a browser may refuse the clipboard (WebKit, or a page it
  // doesn't trust), and the message is on the page to be selected by hand.
  await made.getByRole('button', { name: 'Copy the message' }).click();
  await expect(made.getByTestId('copy-status')).toHaveText(/^(Copied\.|Copy failed: )/);

  // The list holds the new invite, open, unlisted, with its note.
  const row = page.getByTestId('invite-row').filter({ hasText: email });
  await expect(row).toHaveCount(1);
  await expect(row.getByTestId('invite-state')).toHaveText('open');
  await expect(row).toContainText('unlisted');
  await expect(row).toContainText('A test invite of the console journey');

  // The page fits with a row's form open and the made invite's block shown (the email field is clear for the next
  // invite). Only how many problems are asserted: the list holds other people's emails, which a problem's description
  // would print.
  await row.getByText('Revoke…').click();
  expect((await layoutProblems(page)).length, 'layout problems on the invites page').toBe(0);

  // A second invite for the same email is refused in a plain line, with the open invite's own revoke control.
  await page.getByLabel('Email').fill(email);
  await page.getByRole('radio', { name: /^Unlisted/ }).check();
  await page.getByRole('button', { name: 'Make the invite' }).click();
  const clash = page.getByTestId('invite-clash');
  await expect(clash).toContainText('This email already has an open invite: revoke it first');
  await expect(clash.getByLabel('Why')).toBeVisible();
  // The first invite's code and message stay on the page after a refused send (it is shown only once).
  await expect(page.getByTestId('invite-made')).toBeVisible();
  expect(
    (await page.getByTestId('invite-message').inputValue()).includes(code),
    'the message of the first invite is still there',
  ).toBe(true);

  // Revoke it through its row, with a reason (required: the field says so).
  const why = row.getByLabel('Why');
  await expect(why).toHaveAttribute('required', '');
  await why.fill('The console journey is done with it');
  await row.getByRole('button', { name: 'Revoke this invite', exact: true }).click();
  await expect(row.getByTestId('invite-state')).toHaveText('revoked');
  await expect(row).toContainText('The console journey is done with it');
  await expect(row.getByText('Revoke…')).toHaveCount(0);
  await page.context().close();
});

test('the agents page opens and shows its forms; nothing is saved there', async ({
  browser,
  browserName,
}) => {
  test.skip(onProduction(), "The console doesn't exist on production until launch");
  const page = await asAdmin(browser, browserName);

  await page.goto('/console/social/agents');
  await expect(page.getByRole('heading', { level: 1, name: 'Agents' })).toBeVisible();
  // Either some agents, each with its two forms, or none yet.
  const agents = page.getByTestId('agent-row');
  if ((await agents.count()) > 0) {
    const first = agents.first();
    await first.getByText('Change limits and mark').click();
    await first.getByText('Revoke keys').click();
    // Both forms stand open, and the page still fits (only the count is asserted: a problem's description would print
    // an agent's name).
    await expect(first.getByTestId('agent-limits-form')).toBeVisible();
    await expect(first.getByTestId('agent-keys-form')).toBeVisible();
    expect((await layoutProblems(page)).length, 'layout problems on the agents page').toBe(0);
  } else {
    await expect(page.getByTestId('agents-empty')).toBeVisible();
  }
  await page.context().close();
});

test('the two lists of people, opened where the Screen check opens them, hold no row', async ({
  browser,
  browserName,
}) => {
  test.skip(onProduction(), "The console doesn't exist on production until launch");
  const page = await asAdmin(browser, browserName);
  // The Screen check's screenshots are public: these two addresses must show no email, whoever has been invited.
  const address = (name: string) => {
    const entry = consoleSocialPages.find((candidate) => candidate.name === name);
    if (!entry) throw new Error(`No page called ${name}`);
    return entry.path;
  };
  await page.goto(address('console-social-invites'));
  await expect(page.getByRole('heading', { level: 1, name: 'Invites' })).toBeVisible();
  await expect(page.getByTestId('invite-form')).toBeVisible();
  await expect(page.getByTestId('invites-empty')).toBeVisible();
  await expect(page.getByTestId('invite-row')).toHaveCount(0);
  await page.goto(address('console-social-agents'));
  await expect(page.getByRole('heading', { level: 1, name: 'Agents' })).toBeVisible();
  await expect(page.getByTestId('agents-empty')).toBeVisible();
  await expect(page.getByTestId('agent-row')).toHaveCount(0);
  await page.context().close();
});
