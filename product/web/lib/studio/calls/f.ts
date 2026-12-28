import { z } from 'zod';
import { learntSchema } from '@/lib/brain/cache.ts';
import { learnt } from '@/lib/brain/live.ts';
import { define } from './define.ts';

/** The builder's calls of the brain, beside those in `a.ts`. */
export const f = {
  /** What the brain has learnt, to hand to `suggest`: the same for everybody. While there is nothing, it is our written book. */
  'brain.live': define({
    may: 'anybody',
    in: z.strictObject({}),
    out: z.object({ learnt: learntSchema }),
    run: async () => ({ learnt: await learnt() }),
  }),
} as const;
