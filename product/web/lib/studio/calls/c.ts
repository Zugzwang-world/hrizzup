import { runWay, ways } from '@hrizzup/first';
import { answersSchema, facetsSchema, kindSchema } from '@hrizzup/page';
import { z } from 'zod';
import { Refusal } from '../refusal.ts';
import { define } from './define.ts';

const result = z.object({
  id: z.string(),
  title: z.string(),
  says: z.string(),
  picture: z.string().optional(),
  when: facetsSchema,
});

const way = z.object({
  id: z.string(),
  title: z.string(),
  says: z.string(),
  kind: kindSchema.optional(),
  asks: z.array(
    z.object({
      id: z.string(),
      ask: z.string(),
      as: z.enum(['one', 'some', 'picture', 'this-or-that', 'type', 'photo', 'between']),
      choices: z
        .array(
          z.object({
            id: z.string(),
            says: z.string(),
            picture: z.string().optional(),
            tells: facetsSchema,
            goto: z.string().optional(),
          }),
        )
        .optional(),
      skip: z.boolean().optional(),
      fills: z.string().optional(),
    }),
  ),
  results: z.array(result).optional(),
});

/** The ways of coming in: a survey as data, and what somebody's answers to it come to. */
export const c = {
  'way.list': define({
    may: 'anybody',
    in: z.strictObject({}),
    out: z.object({ ways: z.array(way) }),
    run: async () => ({ ways: [...ways] }),
  }),
  'way.run': define({
    may: 'anybody',
    in: z.strictObject({
      way: z.string().max(60),
      given: z.record(
        z.string().max(60),
        z.union([z.string().max(4000), z.array(z.string().max(400)).max(40), z.number()]),
      ),
    }),
    out: z.object({
      answers: answersSchema,
      result: result.optional(),
      told: z.array(z.object({ line: z.string(), from: z.string() })),
    }),
    async run(_, input) {
      const found = ways.find((one) => one.id === input.way);
      if (!found) throw new Refusal('gone', 'These questions are gone. Try the others.');
      const { answers, ...rest } = runWay(found, input.given);
      const read = answersSchema.safeParse(answers);
      if (!read.success) {
        const field = String(read.error.issues[0]?.path[0] ?? 'answer');
        throw new Refusal('shape', `Something in "${field}" can't be read. Try it again.`);
      }
      return { answers, ...rest };
    },
  }),
} as const;
