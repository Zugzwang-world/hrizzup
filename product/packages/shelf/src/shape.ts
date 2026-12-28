import { z } from 'zod';
import { type ElementRecord, type Field, SORTS, TURNS } from './types.ts';

/** The shape every record must have, small elements' and core elements' alike. Checked by a test, never on a page. */

const word = z.string().max(80);
const name = z.string().regex(/^[a-zA-Z][\w-]{0,40}$/);
const at = z.string().regex(/^[a-zA-Z][\w-]*(\/[a-zA-Z][\w-]*)?$/);
/** One path, or several with a bar between them where any of them is enough. */
const start = z
  .string()
  .max(200)
  .refine((some) => some.split('|').every((one) => at.safeParse(one).success));
const json = z.json();
const value = z.union([z.string().max(80), z.number(), z.boolean()]);

const said = {
  ask: z.string().max(160).optional(),
  label: z.string().max(80).optional(),
  from: z
    .enum(['name', 'line', 'photos', 'song', 'place', 'loves', 'facts', 'asked', 'link', 'title'])
    .optional(),
  need: z.literal(true).optional(),
};

export const FieldShape: z.ZodType<Field> = z.lazy(() =>
  z.discriminatedUnion('kind', [
    z.strictObject({
      kind: z.enum(['text', 'long_text']),
      ...said,
      max: z.number().int().positive().max(20_000),
      line: z.number().int().positive().optional(),
      rows: z.number().int().positive().optional(),
      default: z.string().optional(),
    }),
    z.strictObject({
      kind: z.literal('number'),
      ...said,
      min: z.number().optional(),
      max: z.number().optional(),
      default: z.number().optional(),
    }),
    z.strictObject({ kind: z.literal('boolean'), ...said, default: z.boolean().optional() }),
    z.strictObject({ kind: z.literal('date'), ...said }),
    z.strictObject({ kind: z.literal('link'), ...said }),
    z.strictObject({
      kind: z.literal('colour'),
      ...said,
      as: word.optional(),
      default: z.string().max(40).optional(),
    }),
    z.strictObject({
      kind: z.literal('choice'),
      ...said,
      options: z
        .array(z.strictObject({ name: value, label: word }))
        .min(1)
        .max(80),
      default: value.optional(),
    }),
    z.strictObject({
      kind: z.literal('file'),
      ...said,
      of: z.enum(['picture', 'cut', 'ink', 'sound', 'model']),
      shape: z
        .string()
        .regex(/^\d+(\.\d+)?:\d+(\.\d+)?$/)
        .optional(),
    }),
    z.strictObject({ kind: z.literal('doc'), ...said, max: z.number().optional() }),
    z.strictObject({
      kind: z.literal('list'),
      ...said,
      max: z.number().int().positive().max(400),
      of: FieldShape,
    }),
    z.strictObject({
      kind: z.literal('group'),
      ...said,
      fields: z.record(name, FieldShape),
    }),
  ]),
) as z.ZodType<Field>;

const FromShape = z.union([
  word,
  z.strictObject({
    of: z.union([word, z.array(word).min(1)]),
    join: z.string().max(8).optional(),
    as: z.enum(['upper', 'lower', 'time', 'number', 'one', 'short']).optional(),
    else: json.optional(),
  }),
]);

const RecipeShape = z.strictObject({
  as: name,
  to: at,
  takes: z.enum(['list', 'text', 'picture', 'cut', 'sound', 'link', 'song', 'links', 'pictures']),
  least: z.number().int().min(0).optional(),
  most: z.number().int().positive().max(400).optional(),
  map: z.record(name, FromShape).optional(),
  also: z.record(name, json).optional(),
  set: z.record(name, json).optional(),
  vary: z.record(name, z.array(json).min(1)).optional(),
  needs: z
    .array(z.enum(['name', 'note', 'price', 'when', 'count', 'picture', 'sound', 'link']))
    .optional(),
  long: z.record(name, z.number().int().positive()).optional(),
  sorts: z.array(z.enum(SORTS)).min(1).optional(),
});

export const RecordShape = z.strictObject({
  key: z.string().regex(/^(small|core|own)\/[a-z0-9][a-z0-9-]{1,60}$/),
  version: z.number().int().positive(),
  name: z.string().min(1).max(60),
  says: z.string().min(1).max(160),
  fill: z.record(name, FieldShape),
  look: z.record(name, FieldShape),
  starts: z.array(start),
  about: z.array(z.string().max(120)),
  plug: z.literal(1).optional(),
  small: z.literal(true).optional(),
  remix: z.enum(['all', 'look']).optional(),
  group: word.optional(),
  suits: z.array(word).optional(),
  job: z.array(word).optional(),
  kind: word.optional(),
  mood: z.array(word).optional(),
  colour: z.array(word).optional(),
  goes: z.array(word).optional(),
  loud: word.optional(),
  era: word.optional(),
  does: z.string().max(160).optional(),
  size: z
    .strictObject({
      least: z.number().positive().optional(),
      narrow: z.number().positive().optional(),
      wide: z.number().positive().optional(),
      turn: z.literal(TURNS).optional(),
      most: z.number().positive().optional(),
      page: z.literal(true).optional(),
      half: z.boolean().optional(),
    })
    .optional(),
  clear: z.literal(true).optional(),
  heavy: z.literal(true).optional(),
  front: z
    .strictObject({
      file: word,
      tall: z.strictObject({ phone: z.number(), laptop: z.number() }).optional(),
      least: z.number().optional(),
    })
    .optional(),
  full: z.strictObject({ file: word }).optional(),
  print: z.strictObject({ file: word, size: word.optional() }).optional(),
  still: z
    .strictObject({
      narrow: word.optional(),
      wide: word.optional(),
      small: word.optional(),
      big: word.optional(),
    })
    .optional(),
  players: z.array(word).optional(),
  bound: z.array(word).optional(),
  recipes: z.array(RecipeShape).optional(),
  adds: z.array(word).optional(),
  waits: z.literal(true).optional(),
  ideas: z.array(z.string().max(300)).optional(),
  why: z.string().max(400).optional(),
  samples: z.array(word).optional(),
  example: z.string().max(160).optional(),
  credits: z
    .array(
      z.strictObject({
        who: z.string().min(1).max(200),
        url: z.url(),
        note: z.string().max(1200).optional(),
        licence: z.string().min(1).max(120),
      }),
    )
    .optional(),
  bytes: z.number().int().positive().optional(),
});

/** One line for each file: where it lies in the element's folder, its size, its SHA-256. */
export const FileLines = z.array(
  z.tuple([
    z
      .string()
      .regex(/^\w[\w./@+-]*$/)
      .max(160),
    z.number().int().min(0),
    z.string().regex(/^[0-9a-f]{64}$/),
  ]),
);

export const checked = (record: unknown): ElementRecord =>
  RecordShape.parse(record) as unknown as ElementRecord;
