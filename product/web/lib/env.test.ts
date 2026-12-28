import { describe, expect, it } from 'vitest';
import {
  brainLearns,
  currentEnvironment,
  currentRegion,
  identityEnabled,
  signInTestEnabled,
  siteOrigin,
  socialEnabled,
  studioEnabled,
} from './env.ts';

describe('currentEnvironment', () => {
  it('reads Vercel target environments', () => {
    expect(currentEnvironment({ VERCEL: '1', VERCEL_TARGET_ENV: 'staging' })).toBe('staging');
    expect(currentEnvironment({ VERCEL: '1', VERCEL_TARGET_ENV: 'preview' })).toBe('preview');
    expect(currentEnvironment({ VERCEL: '1', VERCEL_TARGET_ENV: 'production' })).toBe('production');
  });

  it('treats anything unexpected on Vercel as production, so test pages never leak there', () => {
    expect(currentEnvironment({ VERCEL: '1' })).toBe('production');
    expect(currentEnvironment({ VERCEL: '1', VERCEL_TARGET_ENV: 'qa' })).toBe('production');
    expect(signInTestEnabled({ VERCEL: '1' })).toBe(false);
  });

  it('is development off Vercel', () => {
    expect(currentEnvironment({})).toBe('development');
    expect(signInTestEnabled({})).toBe(true);
  });
});

describe('currentRegion', () => {
  it('reports the function region, or local on this Mac', () => {
    expect(currentRegion({ VERCEL: '1', VERCEL_REGION: 'bom1' })).toBe('bom1');
    expect(currentRegion({})).toBe('local');
  });
});

describe('social', () => {
  it('is on staging, its previews and this Mac, and off on production, forever', () => {
    for (const env of [
      { VERCEL: '1', VERCEL_TARGET_ENV: 'staging' },
      { VERCEL: '1', VERCEL_TARGET_ENV: 'preview' },
      { VERCEL: '1', VERCEL_ENV: 'preview' },
      {},
    ]) {
      expect(socialEnabled(env), JSON.stringify(env)).toBe(true);
    }
    expect(socialEnabled({ VERCEL: '1', VERCEL_TARGET_ENV: 'production' })).toBe(false);
  });

  it('is off on anything unexpected on Vercel, as production is the safest reading', () => {
    for (const env of [{ VERCEL: '1' }, { VERCEL: '1', VERCEL_TARGET_ENV: 'qa' }]) {
      expect(socialEnabled(env), JSON.stringify(env)).toBe(false);
    }
  });
});

describe('identityEnabled', () => {
  it('is on in staging, its previews and this Mac, and off on production', () => {
    for (const env of [
      { VERCEL: '1', VERCEL_TARGET_ENV: 'staging' },
      { VERCEL: '1', VERCEL_TARGET_ENV: 'preview' },
      { VERCEL: '1', VERCEL_ENV: 'preview' },
      {},
    ]) {
      expect(identityEnabled(env), JSON.stringify(env)).toBe(true);
    }
    expect(identityEnabled({ VERCEL: '1', VERCEL_TARGET_ENV: 'production' })).toBe(false);
  });

  it('is off on anything unexpected on Vercel, as production is the safest reading', () => {
    for (const env of [{ VERCEL: '1' }, { VERCEL: '1', VERCEL_TARGET_ENV: 'qa' }]) {
      expect(identityEnabled(env), JSON.stringify(env)).toBe(false);
    }
  });
});

describe('brainLearns', () => {
  it('is on where the builder is, except where merged code isn’t, on a preview and this Mac: they share staging’s database', () => {
    expect(brainLearns({ VERCEL: '1', VERCEL_TARGET_ENV: 'staging' })).toBe(true);
    for (const env of [
      {},
      { VERCEL: '1', VERCEL_TARGET_ENV: 'preview' },
      { VERCEL: '1', VERCEL_ENV: 'preview' },
      { VERCEL: '1', VERCEL_TARGET_ENV: 'production' },
      { VERCEL: '1' },
    ]) {
      expect(brainLearns(env), JSON.stringify(env)).toBe(false);
    }
  });
});

describe('studioEnabled', () => {
  it('is on in staging, its previews and development, and off on production', () => {
    for (const env of [
      { VERCEL: '1', VERCEL_TARGET_ENV: 'staging' },
      { VERCEL: '1', VERCEL_TARGET_ENV: 'preview' },
      { VERCEL: '1', VERCEL_ENV: 'preview' },
      {},
    ]) {
      expect(studioEnabled(env), JSON.stringify(env)).toBe(true);
    }
    expect(studioEnabled({ VERCEL: '1', VERCEL_TARGET_ENV: 'production' })).toBe(false);
  });

  it('is off on anything unexpected on Vercel, as production is the safest reading', () => {
    for (const env of [{ VERCEL: '1' }, { VERCEL: '1', VERCEL_TARGET_ENV: 'qa' }]) {
      expect(studioEnabled(env), JSON.stringify(env)).toBe(false);
    }
  });
});

describe('siteOrigin', () => {
  it('is the site’s own address in production and in staging', () => {
    expect(siteOrigin({ VERCEL: '1', VERCEL_TARGET_ENV: 'production' })).toBe(
      'https://hrizzup.com',
    );
    expect(siteOrigin({ VERCEL: '1' })).toBe('https://hrizzup.com');
    expect(siteOrigin({ VERCEL: '1', VERCEL_TARGET_ENV: 'staging' })).toBe(
      'https://staging.hrizzup.com',
    );
  });

  it('is the deployment’s own address in a preview, and production’s when Vercel didn’t say', () => {
    const preview = { VERCEL: '1', VERCEL_TARGET_ENV: 'preview' };
    expect(siteOrigin({ ...preview, VERCEL_URL: 'hrizzup-abc123-team.vercel.app' })).toBe(
      'https://hrizzup-abc123-team.vercel.app',
    );
    expect(siteOrigin(preview)).toBe('https://hrizzup.com');
    expect(siteOrigin({ VERCEL: '1', VERCEL_ENV: 'preview', VERCEL_URL: 'x.vercel.app' })).toBe(
      'https://x.vercel.app',
    );
  });

  it('is localhost on this Mac, at the port it runs on (3000 when none)', () => {
    expect(siteOrigin({})).toBe('http://localhost:3000');
    expect(siteOrigin({ PORT: '3207' })).toBe('http://localhost:3207');
  });

  it('is never the address of a request: a host header changes nothing, as it is never read', () => {
    expect(siteOrigin({ VERCEL: '1', VERCEL_TARGET_ENV: 'staging', HOST: 'evil.example' })).toBe(
      'https://staging.hrizzup.com',
    );
    expect(siteOrigin.length).toBeLessThanOrEqual(1);
  });
});
