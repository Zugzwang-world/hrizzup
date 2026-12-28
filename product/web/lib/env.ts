import type { Environment } from '@hrizzup/core';

/** Environment variables, as a plain map (so tests can pass their own). */
type Env = Readonly<Record<string, string | undefined>>;

/**
 * Which of the four environments this code is running in (blueprint section 3).
 *
 * On Vercel, `VERCEL_TARGET_ENV` names the environment: `production`, `preview`, or a custom
 * environment's name (`staging`). Anything unexpected on Vercel counts as production, the
 * safest reading: production never shows the test pages or the environment badge. Off
 * Vercel (this Mac), it is development.
 */
export function currentEnvironment(env: Env = process.env): Environment {
  if (!env.VERCEL) return 'development';
  switch (env.VERCEL_TARGET_ENV ?? env.VERCEL_ENV) {
    case 'staging':
      return 'staging';
    case 'preview':
      return 'preview';
    default:
      return 'production';
  }
}

/**
 * Bots' API keys (PLAN.md step 3.5a) work on staging, its previews and this Mac, the demo, and not on
 * production until its API opens at launch (step 5.2): there, making a key answers "not set up
 * here" and a request with a key is refused.
 */
export function apiKeysEnabled(env: Env = process.env): boolean {
  return currentEnvironment(env) !== 'production';
}

/**
 * The public API's docs page, its OpenAPI file and llms.txt (PLAN.md step 3.5a) describe staging,
 * the demo: they're on staging, its previews and this Mac, and not on production until its API
 * opens at launch.
 */
export function apiDocsEnabled(env: Env = process.env): boolean {
  return currentEnvironment(env) !== 'production';
}

/** The sign-in test page and Google sign-in run everywhere except production, until launch. */
export function signInTestEnabled(env: Env = process.env): boolean {
  return currentEnvironment(env) !== 'production';
}

/**
 * The console (its pages and its calls in the typed API) follows the same production rule
 * as the sign-in routes: it exists everywhere except production until launch, and on production
 * it answers "not found" to everyone, admins included (PLAN.md step 1.7c).
 */
export function consoleEnabled(env: Env = process.env): boolean {
  return signInTestEnabled(env);
}

/**
 * Social's V1 beta (docs/social/build.md, D14) lives on staging, its previews and this Mac, and not
 * on production until launch: there every social call answers "No such call", and `/skill.md` is not
 * found, as bots' keys and the MCP server already are (production starts clean).
 */
export function socialEnabled(env: Env = process.env): boolean {
  return currentEnvironment(env) !== 'production';
}

/**
 * Identity (accounts, pages and their calls: docs/design/pages.md, section 7) lives on staging, its previews and this Mac, and
 * not on production until launch: there every identity call answers "No such call" and every page address answers "not found",
 * before any read. Production has no pages until launch, and its empty database is never asked. At launch this switch changes in
 * the launch's own change, as social's (D14) and the sandbox's do.
 */
export function identityEnabled(env: Env = process.env): boolean {
  return currentEnvironment(env) !== 'production';
}

/**
 * The builder and everything round it (the studio, coming in, the marketplace, links, gifts, meeting, elements' and people's
 * files) live on staging, its previews and in development, and not on production until launch: there every one of their
 * addresses and calls answers "not found" before anything is read, and the holding page stays.
 */
export function studioEnabled(env: Env = process.env): boolean {
  return currentEnvironment(env) !== 'production';
}

/**
 * Where the brain takes pages in and learns (docs/brain/design.md, section 5): on staging, and on production once the builder is there.
 * A preview and this Mac work on staging's database with code nobody has merged yet, so there it only answers what it knows, and
 * forgets.
 */
export function brainLearns(env: Env = process.env): boolean {
  return studioEnabled(env) && ['staging', 'production'].includes(currentEnvironment(env));
}

/**
 * The origin every address a page's forms write begins with (docs/design/identity-machine.md, section 11.3, rule 6): the text
 * version, the structured labels, the API's answers and the `<link>`s of a page name their own addresses absolutely, from here and
 * never from the request, so a page's copy is the same for everyone who asks and an `X-Forwarded-Host` can't change it.
 *
 * - production: `https://hrizzup.com`;
 * - staging: `https://staging.hrizzup.com`;
 * - a preview: `https://${VERCEL_URL}` (the deployment's own address), or production's when Vercel didn't set it;
 * - development: `http://localhost:${PORT}` (3000 when `PORT` is unset).
 *
 * It never reads a request.
 */
export function siteOrigin(env: Env = process.env): string {
  switch (currentEnvironment(env)) {
    case 'production':
      return 'https://hrizzup.com';
    case 'staging':
      return 'https://staging.hrizzup.com';
    case 'preview':
      return env.VERCEL_URL ? `https://${env.VERCEL_URL}` : 'https://hrizzup.com';
    default:
      return `http://localhost:${env.PORT ?? '3000'}`;
  }
}

/** The region the function runs in (`bom1` on Vercel), or `local` on this Mac. */
export function currentRegion(env: Env = process.env): string {
  return env.VERCEL_REGION ?? (env.VERCEL ? 'unknown' : 'local');
}

/** The commit this deployment was built from, or `local`. */
export function currentCommit(env: Env = process.env): string {
  return env.VERCEL_GIT_COMMIT_SHA ?? 'local';
}
