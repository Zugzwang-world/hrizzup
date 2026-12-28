import { z } from 'zod';
import { isJson } from './json.ts';
import { LIMITS, OWN } from './limits.ts';
import { isRoomWord } from './room-word.ts';
import type {
  Band,
  Box,
  Facts,
  FileFacts,
  Gift,
  Item,
  Json,
  Link,
  List,
  Look,
  Op,
  Page,
  Room,
  Step,
  Thing,
} from './types.ts';

/** The shapes of `types.ts` as zod. Nothing unknown gets through: a field this doesn't name is refused, never kept quietly. */

const words = (most: number, least = 0) =>
  z
    .string()
    .min(least)
    .max(most)
    .refine((text): boolean => isJson(text), 'This text is broken');
const between = (least: number, most: number) => z.number().min(least).max(most);
const id = (start: string, letters: string) => z.string().regex(new RegExp(`^${start}${letters}$`));

export const jsonSchema: z.ZodType<Json> = z.custom<Json>((value) => isJson(value), {
  message: 'This is not plain data',
});

export const thingId = id('t_', '[a-z0-9]{8}');
export const bandId = id('b_', '[a-z0-9]{2,16}');
export const roomId = id('r_', '[a-z0-9]{2,16}');
export const listId = id('l_', '[a-z0-9]{2,16}');
export const itemId = z.string().regex(/^[A-Za-z0-9_-]{1,40}$/);
export const fileId = id('f_', '[A-Za-z0-9]{16}');
export const docId = id('d_', '[A-Za-z0-9]{16}');
export const pageId = id('p_', '[a-z0-9]{12}');
export const linkId = id('k_', '[a-z0-9]{12}');
/** Made in the browser, so a step sent twice is one step. */
export const refSchema = z.string().regex(/^[A-Za-z0-9_-]{4,60}$/);

const colour = z.string().regex(/^#[0-9a-fA-F]{6}$/);
const day = z.iso.date();
const moment = z.iso.datetime({ offset: true });
const time = z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$|^24:00$/);
/** Where a link may lead. Anything else (`javascript:`, `data:`, `http:`) is refused. */
export const linkTo = z
  .string()
  .max(2000)
  .regex(/^(?:https:\/\/[^\s/]|mailto:[^\s@]+@|tel:\+?[\d])\S*$/i);
const webAddress = z
  .string()
  .max(2000)
  .regex(/^https:\/\/[^\s/]\S*$/i);

export const groundSchema = z.strictObject({
  sort: z.enum(['plain', 'photo', 'paper', 'cloth', 'wood', 'wall', 'sky']),
  is: words(80).optional(),
  file: fileId.optional(),
  scale: between(0.05, 20).optional(),
}) satisfies z.ZodType<Look['ground']>;

const tie = z.enum(['bare', 'tape', 'pin', 'frame', 'clip', 'stitch']);
const dial = between(0, 100);
const dials = z.strictObject({ night: dial, messy: dial, loud: dial, worn: dial });

export const lookSchema = z.strictObject({
  ground: groundSchema,
  colours: z.tuple([colour, colour, colour, colour, colour]),
  light: z.enum(['day', 'dusk', 'night', 'hour']),
  letters: z.strictObject({
    way: words(40, 1),
    set: words(40, 1),
    ink: words(40).optional(),
    shade: words(40).optional(),
  }),
  hand: words(40),
  text: z.enum(['grotesk', 'serif', 'slab', 'mono', 'round', 'narrow', 'typewriter', 'news']),
  tie,
  dials,
}) satisfies z.ZodType<Look>;

export const factsSchema = z.strictObject({
  for: z.array(words(LIMITS.said, 1)).max(LIMITS.for).optional(),
  loves: z.array(words(LIMITS.said, 1)).max(LIMITS.loves).optional(),
  hours: z
    .strictObject({
      zone: words(60, 1),
      week: z.array(z.array(z.tuple([time, time])).max(6)).length(7),
      note: words(200).optional(),
    })
    .optional(),
  place: z
    .strictObject({
      words: words(300),
      city: words(80).optional(),
      country: words(80).optional(),
      map: webAddress.optional(),
    })
    .optional(),
  phone: words(40).optional(),
  mail: words(254).optional(),
  links: z
    .array(z.strictObject({ id: itemId, to: linkTo, says: words(120) }))
    .max(LIMITS.links)
    .optional(),
  song: z
    .strictObject({
      link: webAddress,
      title: words(200),
      by: words(200).optional(),
      cover: fileId.optional(),
    })
    .optional(),
}) satisfies z.ZodType<Facts>;

export const itemSchema = z.strictObject({
  id: itemId,
  name: words(200),
  note: words(1000).optional(),
  price: words(60).optional(),
  when: words(120).optional(),
  count: between(-1e9, 1e9).optional(),
  picture: fileId.optional(),
  sound: fileId.optional(),
  link: linkTo.optional(),
  off: z.boolean().optional(),
}) satisfies z.ZodType<Item>;

export const listSchema = z.strictObject({
  id: listId,
  name: words(80),
  items: z.array(itemSchema).max(LIMITS.items),
}) satisfies z.ZodType<List>;

export const roomSchema = z.strictObject({
  id: roomId,
  word: z.string().max(30).refine(isRoomWord),
  name: words(LIMITS.name, 1),
}) satisfies z.ZodType<Room>;

export const bandSchema = z.strictObject({
  id: bandId,
  room: z.union([z.literal(''), roomId]),
  way: z.enum(['one', 'side', 'grid', 'strip', 'list', 'full', 'free']),
  wide: z.union([z.literal(2), z.literal(3), z.literal(4)]).optional(),
  air: z.enum(['close', 'normal', 'far']).optional(),
  edge: z.enum(['page', 'window']).optional(),
  ground: groundSchema.optional(),
  tall: between(1, 20000).optional(),
  title: words(LIMITS.title).optional(),
  hidden: z.literal(true).optional(),
}) satisfies z.ZodType<Band>;

export const boxSchema = z.strictObject({
  x: between(-5000, 5000),
  y: between(-5000, 50000),
  w: between(1, 5000),
  h: between(1, 20000),
  r: between(-360, 360),
}) satisfies z.ZodType<Box>;

const ELEMENT = /^(?!own\/)[a-z0-9]+(?:-[a-z0-9]+)*\/[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const thingSchema = z.strictObject({
  id: thingId,
  band: bandId,
  is: z.union([z.enum(OWN), z.string().max(120).regex(ELEMENT)]),
  ver: z.number().int().min(1).max(100000),
  fill: jsonSchema,
  look: jsonSchema,
  span: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]).optional(),
  at: z.strictObject({ phone: boxSchema, wide: boxSchema.optional() }).optional(),
  tie: tie.optional(),
  back: z.strictObject({ words: words(2000).optional(), picture: fileId.optional() }).optional(),
  does: z
    .strictObject({
      open: z.union([z.enum(['talk', 'back']), roomId, webAddress]).optional(),
      power: words(40).optional(),
    })
    .optional(),
  from: z
    .strictObject({
      page: words(80).optional(),
      remix: words(120).optional(),
      by: words(LIMITS.name).optional(),
    })
    .optional(),
  tone: dials.partial().optional(),
  hidden: z.literal(true).optional(),
}) satisfies z.ZodType<Thing>;

export const giftSchema = z.strictObject({
  to: words(LIMITS.name, 1),
  from: words(LIMITS.name, 1),
  words: words(1000).optional(),
  day: day.optional(),
}) satisfies z.ZodType<Gift>;

export const kindSchema = z.enum(['person', 'business', 'organisation']);

export const pageSchema = z.strictObject({
  v: z.literal(2),
  kind: kindSchema,
  name: words(LIMITS.name, 1),
  line: words(LIMITS.line),
  facts: factsSchema,
  lists: z.array(listSchema).max(LIMITS.lists),
  look: lookSchema,
  rooms: z.array(roomSchema).max(LIMITS.rooms),
  bands: z.array(bandSchema).max(LIMITS.bands),
  things: z.array(thingSchema).max(LIMITS.things),
  open: z.boolean(),
  gift: giftSchema.optional(),
}) satisfies z.ZodType<Page>;

const path = z.string().min(1).max(400);
/** An object with an id, and whatever else its list holds. */
const one = z.custom<{ id: string } & { [key: string]: Json }>(
  (value) => isJson(value) && typeof (value as { id?: unknown } | null)?.id === 'string',
  { message: 'This needs an id' },
);

export const opSchema = z.discriminatedUnion('do', [
  z.strictObject({ do: z.literal('set'), at: path, to: jsonSchema }),
  z.strictObject({ do: z.literal('cut'), at: path }),
  z.strictObject({ do: z.literal('add'), in: path, one, after: z.string().nullable().optional() }),
  z.strictObject({ do: z.literal('drop'), in: path, id: z.string().max(80) }),
  z.strictObject({
    do: z.literal('move'),
    in: path,
    id: z.string().max(80),
    after: z.string().max(80).nullable(),
  }),
]) satisfies z.ZodType<Op>;

export const bySchema = z.strictObject({
  who: z.enum(['hand', 'code', 'ai']),
  name: words(60).optional(),
});

export const stepSchema = z.strictObject({
  n: z.number().int().min(1),
  ref: refSchema,
  by: bySchema,
  says: words(LIMITS.says, 1),
  ops: z.array(opSchema).max(LIMITS.stepOps),
  // What takes a step back can be longer than the step: a band that goes brings its things back one by one.
  back: z.array(opSchema),
  of: refSchema.optional(),
  undoes: z.number().int().min(1).optional(),
  at: moment,
}) satisfies z.ZodType<Step>;

/** Things a link switches, each by its key (`place/on.ts`). */
export const switchesSchema = z
  .array(z.string().regex(/^[A-Za-z0-9_-]{1,60}(?:\/[A-Za-z0-9_-]{1,60})?$/))
  .max(2000);

export const linkSchema = z.strictObject({
  id: linkId,
  name: words(60, 1),
  sort: z.enum(['main', 'private']),
  code: z
    .string()
    .regex(/^[A-Za-z0-9]{22}$/)
    .optional(),
  show: switchesSchema,
  hide: switchesSchema,
  news: z.enum(['show', 'hide']),
  ends: moment.optional(),
  off: z.boolean().optional(),
  made: moment,
}) satisfies z.ZodType<Link>;

export const fileFactsSchema = z.strictObject({
  id: fileId,
  sort: z.enum(['picture', 'cut', 'ink', 'sound', 'model']),
  wide: z.number().optional(),
  tall: z.number().optional(),
  colours: z.array(colour).optional(),
  small: z.string().max(4000).optional(),
  seconds: z.number().optional(),
  bytes: z.number(),
  url: z.string(),
  sizes: z.array(z.tuple([z.number(), z.string()])).optional(),
}) satisfies z.ZodType<FileFacts>;
