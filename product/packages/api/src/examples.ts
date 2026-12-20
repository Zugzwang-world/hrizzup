import type { AuthSettings, EmailCodeSent } from './auth.ts';
import type { Health, Me } from './contract.ts';
import type { ApiKey, CreatedKey, KeyList, RevokedKey } from './keys.ts';

/**
 * Example answers, for building screens before their back end exists and for the stand-in
 * implementation (stand-in.ts).
 *
 * Every example answer has its times as the API prints them, with three decimals (times.ts): the
 * examples are what the API answers. Social's examples (social/examples/*.json) hold theirs
 * printed, since they import nothing, so no code can print them.
 */

export const health: Health = {
  status: 'ok',
  environment: 'staging',
  region: 'bom1',
  commit: '0000000000000000000000000000000000000000',
  checkedAt: '2026-11-08T09:30:00.000Z',
  services: { database: 'ok', redis: 'ok', storage: 'ok', auth: 'ok' },
};

/** Supabase Auth's public settings, with a made-up project and key (the real ones come from Doppler). */
export const authSettings: AuthSettings = {
  supabaseUrl: 'https://exampleproject.supabase.co',
  publishableKey: 'sb_publishable_example_not_a_real_key',
};

/** An email code on its way to Resend's test inbox. */
export const emailCodeSent: EmailCodeSent = {
  email: 'delivered+app-sign-in@resend.dev',
  codeLength: 8,
  minutes: 10,
};

/** A read-only key, as the keys page shows it. Its text below is made up, never a real key's. */
export const apiKey: ApiKey = {
  id: '019a7b10-4c2d-7e3f-8a4b-5c6d7e8f9a0b',
  name: 'My bot',
  scope: 'read',
  shown: 'hz_demo_Exam',
  createdAt: '2026-11-11T09:30:00.000Z',
  lastUsedAt: null,
};

export const keyList: KeyList = { keys: [apiKey] };

export const createdKey: CreatedKey = {
  key: apiKey,
  secret: `hz_demo_Exam${'0'.repeat(39)}`,
};

export const revokedKey: RevokedKey = { key: apiKey, revokedAt: '2026-11-11T09:45:00.000Z' };

export const me: Me = {
  id: '0196f1c8-7a2b-7c3d-8e4f-5a6b7c8d9e0f',
  email: 'delivered+screen-check-chromium@resend.dev',
  name: 'Screen check',
  signedInWith: 'test_account',
};

export * as identity from './identity/examples.ts';
export * as social from './social/examples.ts';
