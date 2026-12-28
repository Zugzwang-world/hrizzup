import { afterEach, describe, expect, it, vi } from 'vitest';

/** Who may ask for the camera and the microphone: our own studio, and nothing else anywhere. */
async function policies(env: Record<string, string>) {
  vi.resetModules();
  for (const [name, value] of Object.entries(env)) vi.stubEnv(name, value);
  const { default: config } = await import('../../next.config.ts');
  const all = (await config.headers?.()) ?? [];
  return all
    .map(({ source, headers }) => ({
      source,
      policy: headers.filter((one) => one.key === 'Permissions-Policy').map((one) => one.value),
    }))
    .filter(({ policy }) => policy.length > 0); // an entry that sends something else says nothing about these
}

afterEach(() => vi.unstubAllEnvs());

describe('the camera and the microphone', () => {
  it('are closed everywhere, then opened for the studio alone, for our own site only', async () => {
    const [everywhere, studio, ...more] = await policies({});
    expect(everywhere?.source).toBe('/:path*');
    expect(everywhere?.policy).toEqual([
      'camera=(), microphone=(), geolocation=(), browsing-topics=()',
    ]);
    // A later header of the same name wins in Next.js, so the order is part of this.
    expect(studio?.source).toBe('/studio/:path*');
    expect(studio?.policy).toEqual([
      'camera=(self), microphone=(self), geolocation=(), browsing-topics=()',
    ]);
    expect(more).toEqual([]);
  });

  it('are closed everywhere on production', async () => {
    const all = await policies({ VERCEL: '1', VERCEL_TARGET_ENV: 'production' });
    expect(all).toHaveLength(1);
    expect(all[0]?.policy[0]).toContain('camera=()');
  });
});
