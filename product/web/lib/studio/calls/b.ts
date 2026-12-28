import { z } from 'zod';

/** Somebody's own AI on a page, as every screen that has the page open is told. */
export const guestSchema = z.object({
  /** "Claude", "ChatGPT". */
  name: z.string(),
  /** It knocks and waits to be let in, it is here, or it was asked to rest. */
  state: z.enum(['asks', 'here', 'rests']),
  /** In its own words: "making the menu darker". */
  doing: z.string().optional(),
  /** Something it wants to know, with a few answers to press. */
  question: z.object({ id: z.string(), says: z.string(), answers: z.array(z.string()) }).optional(),
});
export type Guest = z.infer<typeof guestSchema>;

/** Lane B's calls. */
export const b = {} as const;
