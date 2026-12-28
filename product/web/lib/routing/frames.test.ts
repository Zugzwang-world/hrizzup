import { buildCustomRoute } from 'next/dist/lib/build-custom-route.js';
import { modifyRouteRegex } from 'next/dist/lib/redirect-status.js';
import { getPathMatch } from 'next/dist/shared/lib/router/utils/path-match.js';
import { afterEach, describe, expect, it, vi } from 'vitest';

/** The policy an address gets, matched by Next.js's own code: its router's way and the way the manifest for Vercel is read. */
async function policyFor(path: string, env: Record<string, string> = {}) {
  vi.resetModules();
  for (const [name, value] of Object.entries(env)) vi.stubEnv(name, value);
  const { default: config } = await import('../../next.config.ts');
  const found: string[] = [];
  for (const { source, headers } of (await config.headers?.()) ?? []) {
    const policies = headers.filter((one) => /^content-security-policy$/i.test(one.key));
    const router = getPathMatch(source, {
      strict: true,
      removeUnnamedParams: true,
      sensitive: false,
      regexModifier: (regex) => modifyRouteRegex(regex),
    })(path);
    const manifest = new RegExp(buildCustomRoute('header', { source, headers }).regex, 'i');
    expect(manifest.test(path), `${source} on ${path}`).toBe(router !== false);
    if (router !== false) found.push(...policies.map((one) => one.value));
  }
  return found;
}

afterEach(() => vi.unstubAllEnvs());

describe('what a page may hold in a frame', () => {
  it('is our own elements and the outside players and checks we name, on every page', async () => {
    for (const path of ['/', '/mo', '/mo/songs', '/studio', '/embedded', '/filesystem', '/api/x'])
      expect(await policyFor(path), path).toEqual([
        "frame-src 'self' https://challenges.cloudflare.com https://www.youtube-nocookie.com https://player.vimeo.com https://open.spotify.com https://w.soundcloud.com https://www.mixcloud.com https://bandcamp.com",
      ]);
  });

  it('leaves the files we serve their own, stricter policy', async () => {
    // a header set in next.config.ts takes the place of a route's own of the same name
    expect(await policyFor('/embed/small/eleven-left/1/index.html')).toEqual([]);
    expect(await policyFor('/files/f_aaaaaaaaaaaaaaaa/2000')).toEqual([]);
  });

  it('lets Vercel’s toolbar in on previews only', async () => {
    const vercel = (VERCEL_TARGET_ENV: string) => ({ VERCEL: '1', VERCEL_TARGET_ENV });
    expect((await policyFor('/', vercel('preview')))[0]).toMatch(/ https:\/\/vercel\.live$/);
    for (const environment of ['staging', 'production'])
      expect((await policyFor('/', vercel(environment)))[0]).not.toContain('vercel.live');
  });
});
