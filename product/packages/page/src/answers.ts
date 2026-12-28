import { z } from 'zod';
import { LIMITS } from './limits.ts';
import { fileId, giftSchema, kindSchema, linkTo } from './schema.ts';
import type { FileId, Gift, Kind } from './types.ts';

/** What something is like, in the library's own words, and how much of each measured side it has (0 to 100). */
export type Facets = {
  job?: string[];
  mood?: string[];
  goes?: string[];
  made?: string[];
  colours?: string[];
  loud?: number;
  full?: number;
  dark?: number;
  warm?: number;
  moves?: number;
  straight?: number;
};

/** What somebody told us on the way in. Whatever way they came, it ends here, and it is all the first-page maker sees. */
export type Answers = {
  kind: Kind;
  name: string;
  line?: string;
  for: string[];
  loves: string[];
  told: Facets;
  city?: string;
  files: FileId[];
  link?: string;
  words?: string;
  gift?: Gift;
};

const list = z.array(z.string().min(1).max(60)).max(20).optional();
const side = z.number().min(0).max(100).optional();
export const facetsSchema = z.strictObject({
  job: list,
  mood: list,
  goes: list,
  made: list,
  colours: list,
  loud: side,
  full: side,
  dark: side,
  warm: side,
  moves: side,
  straight: side,
}) satisfies z.ZodType<Facets>;

export const answersSchema = z.strictObject({
  kind: kindSchema,
  name: z.string().min(1).max(LIMITS.name),
  line: z.string().max(LIMITS.line).optional(),
  for: z.array(z.string().min(1).max(LIMITS.said)).max(LIMITS.for),
  loves: z.array(z.string().min(1).max(LIMITS.said)).max(LIMITS.loves),
  told: facetsSchema,
  city: z.string().max(80).optional(),
  files: z.array(fileId).max(20),
  link: linkTo.optional(),
  words: z.string().max(4000).optional(),
  gift: giftSchema.optional(),
}) satisfies z.ZodType<Answers>;
