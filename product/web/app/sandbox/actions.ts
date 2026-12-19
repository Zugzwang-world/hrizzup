'use server';

import { ORPCError, ValidationError } from '@orpc/server';
import { revalidatePath } from 'next/cache';
import { serverApi } from '@/lib/api/server.ts';
import { sandboxOnly } from '@/lib/sandbox/gate.ts';

/**
 * The sandbox's buttons (/sandbox/keys): each sends one of the typed API's own calls, in process
 * (lib/api/server.ts), as whoever is signed in, and answers in words what was done or why it was
 * refused. Like the sandbox's pages, they exist everywhere except production until launch.
 */

export type Answer = { ok: boolean; message: string };

// API keys ---------------------------------------------------------------------------------------------

export type KeyAnswer = Answer & { secret?: string };

const KEY_REFUSALS: Partial<Record<string, string>> = {
  UNAUTHORIZED: 'Sign in first.',
  REFUSED: 'You hold five live keys. Revoke one first.',
  TOO_MANY_REQUESTS: 'You can make at most ten keys an hour. Try again later.',
  NOT_FOUND: 'That key has already been revoked.',
  SERVICE_UNAVAILABLE: 'Keys are not set up here, or the database is busy. Try again.',
};

function explainKey(error: unknown): Answer {
  if (!(error instanceof ORPCError)) throw error;
  if (error.code === 'BAD_REQUEST' && error.cause instanceof ValidationError) {
    const reasons = error.cause.issues.map((issue) => `${issue.message}.`);
    return { ok: false, message: [...new Set(reasons)].join(' ') };
  }
  const words = KEY_REFUSALS[error.code];
  if (!words) throw error;
  return { ok: false, message: words };
}

/** Makes a read-only API key for a bot: its text comes back this once. */
export async function createKeyAction(name: string): Promise<KeyAnswer> {
  sandboxOnly();
  try {
    const made = await serverApi.keys.create({ name, scope: 'read' });
    revalidatePath('/sandbox/keys');
    return {
      ok: true,
      message: `Made "${made.key.name}". Copy it now: it won't be shown again.`,
      secret: made.secret,
    };
  } catch (error) {
    return explainKey(error);
  }
}

/** Revokes one of the person's API keys: it stops working at once. */
export async function revokeKeyAction(id: string): Promise<Answer> {
  sandboxOnly();
  try {
    const revoked = await serverApi.keys.revoke({ id });
    revalidatePath('/sandbox/keys');
    return { ok: true, message: `Revoked "${revoked.key.name}". It no longer works.` };
  } catch (error) {
    return explainKey(error);
  }
}
