/**
 * OpenRouter, straight from this browser: signing in (PKCE), one question, how many are left. The key stays in this browser's own
 * storage and never comes to us: nothing in this file calls Hrizzup.
 * Read on 28 December 2026: openrouter.ai/docs/guides/overview/auth/oauth, /docs/api/reference/limits, /docs/guides/routing/routers/free-router.
 */
const HOME = 'https://openrouter.ai';
const KEY = 'hz-openrouter';
const ON_THE_WAY = 'hz-openrouter-way';
export const FREE = 'openrouter/free';

type Kept = { key: string; model?: string };

const read = <T>(store: Storage, name: string): T | null => {
  try {
    return JSON.parse(store.getItem(name) ?? 'null') as T | null;
  } catch {
    return null;
  }
};

export const signedIn = (): Kept | null => read<Kept>(localStorage, KEY);
export function forget(): void {
  localStorage.removeItem(KEY);
}
export function choose(model: string): void {
  const kept = signedIn();
  if (!kept) return;
  localStorage.setItem(
    KEY,
    JSON.stringify(model === FREE ? { key: kept.key } : { ...kept, model }),
  );
}

const letters = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
const chance = () => letters(crypto.getRandomValues(new Uint8Array(32)));

type OnTheWay = { secret: string; state: string; page?: string };

/** The page somebody went there from: they come back to it, however many they have. */
export const wentFrom = (): string | undefined => read<OnTheWay>(sessionStorage, ON_THE_WAY)?.page;

/** The address to sign in at. It comes back to `back` with a code that only this browser can use. */
export async function wayIn(back: string, page?: string): Promise<string> {
  const secret = chance();
  const state = chance();
  const way: OnTheWay = page ? { secret, state, page } : { secret, state };
  sessionStorage.setItem(ON_THE_WAY, JSON.stringify(way));
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(secret));
  return `${HOME}/auth?${new URLSearchParams({
    callback_url: back,
    code_challenge: letters(new Uint8Array(hash)),
    code_challenge_method: 'S256',
    key_label: 'Hrizzup',
    state,
  })}`;
}

/** Back from there: the code becomes a key. False when it wasn't this browser that asked, or it took too long. */
export async function comeBack(code: string, state: string | null): Promise<boolean> {
  const asked = read<OnTheWay>(sessionStorage, ON_THE_WAY);
  sessionStorage.removeItem(ON_THE_WAY);
  if (!asked || asked.state !== state) return false;
  try {
    const answer = await fetch(`${HOME}/api/v1/auth/keys`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ code, code_verifier: asked.secret, code_challenge_method: 'S256' }),
    });
    const said: unknown = await answer.json();
    const key = said && typeof said === 'object' && 'key' in said ? said.key : null;
    if (!answer.ok || typeof key !== 'string') return false;
    localStorage.setItem(KEY, JSON.stringify({ key }));
    return true;
  } catch {
    return false;
  }
}

export type Fault =
  | 'key'
  | 'credit'
  | 'none-left'
  | 'soon'
  | 'busy'
  | 'closed'
  | 'lost'
  | 'stopped';
export type Said = { ok: true; text: string; model: string } | { ok: false; why: Fault };
export type Line = { role: 'system' | 'user' | 'assistant'; content: string };

/** What a refusal means for the person. A free model of an account that allows none answers "no endpoints" (404). */
function faultOf(status: number, body: unknown): Fault {
  const text = JSON.stringify(body ?? '').toLowerCase();
  if (status === 401 || status === 403) return 'key';
  if (status === 402) return 'credit';
  if (status === 404 && /data policy|privacy|no endpoints|guardrail/.test(text)) return 'closed';
  if (status === 429) return /per-day|per day|daily/.test(text) ? 'none-left' : 'soon';
  return 'busy';
}

/** One question, one answer. */
export async function say(lines: readonly Line[], signal: AbortSignal): Promise<Said> {
  const kept = signedIn();
  if (!kept) return { ok: false, why: 'key' };
  try {
    const answer = await fetch(`${HOME}/api/v1/chat/completions`, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${kept.key}`,
        'content-type': 'application/json',
        'x-title': 'Hrizzup',
      },
      body: JSON.stringify({ model: kept.model ?? FREE, messages: lines, temperature: 0.7 }),
      signal,
      referrerPolicy: 'origin',
    });
    const body = (await answer.json().catch(() => null)) as {
      model?: string;
      error?: { code?: number };
      choices?: { message?: { content?: string | null }; error?: { code?: number } }[];
    } | null;
    // A model that breaks off in the middle answers 200 with the fault inside.
    const inside = body?.error ?? body?.choices?.[0]?.error;
    if (!answer.ok || inside)
      return { ok: false, why: faultOf(inside?.code ?? answer.status, body) };
    return {
      ok: true,
      text: body?.choices?.[0]?.message?.content ?? '',
      model: body?.model ?? '',
    };
  } catch (failed) {
    const stopped = failed instanceof DOMException && failed.name === 'AbortError';
    return { ok: false, why: stopped ? 'stopped' : 'lost' };
  }
}

export type Left = { left: number | null; credit: boolean };

/** How many free ones are left today, and whether there is credit for others. Null when it doesn't say. */
export async function howMany(): Promise<Left | null> {
  const kept = signedIn();
  if (!kept) return null;
  try {
    const answer = await fetch(`${HOME}/api/v1/key`, {
      headers: { authorization: `Bearer ${kept.key}` },
    });
    if (answer.status === 401) {
      forget();
      return null;
    }
    const { data } = (await answer.json()) as {
      data?: { is_free_tier?: boolean; free_model_daily_requests?: { remaining?: number } };
    };
    const left = data?.free_model_daily_requests?.remaining;
    return {
      left: typeof left === 'number' ? Math.max(0, left) : null,
      credit: data?.is_free_tier === false,
    };
  } catch {
    return { left: null, credit: false };
  }
}

export type Model = { id: string; name: string };

/** The AIs there that answer in words, newest first. */
export async function models(): Promise<Model[]> {
  try {
    const answer = await fetch(`${HOME}/api/v1/models`);
    const { data } = (await answer.json()) as {
      data?: { id: string; name: string; architecture?: { output_modalities?: string[] } }[];
    };
    return (data ?? [])
      .filter((one) => one.architecture?.output_modalities?.includes('text') ?? true)
      .map(({ id, name }) => ({ id, name }));
  } catch {
    return [];
  }
}

/** "upstage/solar-pro-3:free" as a person reads it. */
export const modelName = (id: string) => (id.split('/').at(-1) ?? id).replace(/:.*$/, '');

/** When the day's free ones come back: midnight UTC, on this person's own clock. */
export function comesBack(now = new Date()): string {
  const next = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
  const two = (n: number) => String(n).padStart(2, '0');
  return `${two(next.getHours())}:${two(next.getMinutes())}`;
}
