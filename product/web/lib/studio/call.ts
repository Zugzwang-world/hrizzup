import type { CallIn, CallName, CallOut } from './calls/index.ts';
import type { Why } from './refusal.ts';

/** `offline` is only ever said here: the request never came through. */
export type NotDone = { ok: false; why: Why | 'offline'; says: string };
export type Done<N extends CallName> = ({ ok: true } & CallOut<N>) | NotDone;

export const OFFLINE: NotDone = {
  ok: false,
  why: 'offline',
  says: "No connection. Everything you do is kept here and sent when you're back.",
};

/**
 * One call of the builder from the browser: `await call('steps.add', { … })`. It never throws. Look at `ok`: when it is false, `says`
 * is the line to show, and `why` what to do about it.
 */
export async function call<N extends CallName>(
  name: N,
  input: CallIn<N>,
  options: { signal?: AbortSignal; keepalive?: boolean } = {},
): Promise<Done<N>> {
  try {
    const response = await fetch(`/api/studio/${name}`, {
      ...options,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    return (await response.json()) as Done<N>;
  } catch {
    return OFFLINE;
  }
}
export type Caller = typeof call;
