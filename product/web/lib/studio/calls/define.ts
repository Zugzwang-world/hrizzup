import type { z } from 'zod';
import type { Purge } from '@/lib/identity/purge.ts';
import { isNotHere } from '../refusal.ts';
import type { Studio } from '../server.ts';
import type { Me } from '../store.ts';

/**
 * Who may make a call:
 * - `anybody`;
 * - `owner`: whoever holds the page the call names in `id`, by this browser's draft cookie or by their account. The store itself
 *   refuses everybody else; `handle.ts` asks it before the call runs, unless the call does so first of all (`asksFirst`);
 * - `signed-in`: an account, and `signed-in-owner` both;
 * - `admin`: an account on the admins' list.
 */
export type May = 'anybody' | 'owner' | 'signed-in' | 'signed-in-owner' | 'admin';

/** What a call works with. */
export type Context = Omit<Studio, 'clear'> & {
  me: Me;
  /** Clears what visitors were given before a change; `before`: the addresses it had until then (`addressesOf`). Whether they see it now. */
  clear(purge: Purge, before: readonly string[]): Promise<boolean>;
  /** This browser's secret as a hash, made now if it has none, with the cookie that holds it. */
  own(): string;
  /** `https://…` of this site, for addresses people copy. */
  origin: string;
  /** Where the call comes from (`visitor`), for what one place may do only so often. */
  from: string;
};

export type Call<I extends z.ZodType, O extends z.ZodType> = {
  in: I;
  out: O;
  may: May;
  /** The first thing it does is ask the store for its page, which refuses strangers: `handle.ts` needn't ask before it. */
  asksFirst?: true;
  run(context: Context, input: z.output<I>): Promise<z.input<O>>;
};

export const define = <I extends z.ZodType, O extends z.ZodType>(call: Call<I, O>): Call<I, O> =>
  call;

/** A call whose shapes stand, and whose work comes later: it says so in plain words. */
export const later = <I extends z.ZodType, O extends z.ZodType>(
  may: May,
  i: I,
  o: O,
): Call<I, O> => ({
  in: i,
  out: o,
  may,
  run: async () => {
    throw isNotHere();
  },
});
