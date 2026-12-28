import type { Records } from '@hrizzup/page';
import type { z } from 'zod';
import type { FileShelf } from '../files.ts';
import { isNotHere } from '../refusal.ts';
import type { Me, Store } from '../store.ts';

/**
 * Who may make a call:
 * - `anybody`;
 * - `owner`: whoever holds the page the call names in `id`, by this browser's draft cookie or by their account. The store itself
 *   refuses everybody else; `handle.ts` asks it once more before the call runs;
 * - `signed-in`: an account, and `signed-in-owner` both;
 * - `admin`: an account on the admins' list.
 */
export type May = 'anybody' | 'owner' | 'signed-in' | 'signed-in-owner' | 'admin';

/** What a call works with. */
export type Context = {
  me: Me;
  store: Store;
  files: FileShelf;
  shelf: Records;
  /** This browser's secret as a hash, made now if it has none, with the cookie that holds it. */
  own(): string;
  /** `https://…` of this site, for addresses people copy. */
  origin: string;
};

export type Call<I extends z.ZodType, O extends z.ZodType> = {
  in: I;
  out: O;
  may: May;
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
