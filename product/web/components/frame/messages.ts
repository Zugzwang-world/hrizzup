import { z } from 'zod/mini';

/**
 * Everything an element may say to the page (the connection for elements, "The element says"). An element is our own code, but
 * it runs with a stranger's words and files in it, so nothing it says is trusted: what doesn't fit here is dropped unread.
 */

const ref = z.optional(z.union([z.string().check(z.maxLength(80)), z.number()]));
const short = (most: number) => z.string().check(z.maxLength(most));
const box = z.tuple([z.number(), z.number(), z.number(), z.number()]);

/** A further page of this page, by its word. */
const room = z.string().check(z.regex(/^[a-z0-9-]{1,40}$/));
/**
 * A place inside the element, such as `track/3`: it becomes the end of the page's own address, so nothing that could lead out of
 * there (`..`, `//`, a scheme, a question mark, anything escaped).
 */
const place = short(200).check(
  z.regex(/^(?!\/)(?![a-z][a-z0-9+.-]*:)(?!.*(?:\.\.|\/\/))[^\\%?#\p{Cc}]*$/iu),
);

export const About = z.object({
  id: z.optional(z.union([short(120), z.number()])),
  title: z.optional(short(200)),
  /** The id of one of the person's files, or a picture in the element's own folder; the door lets no other through. */
  picture: z.optional(short(2000)),
  /** A first draft of the message, from what the visitor did ("One white, for Amina"). The visitor reads and sends it. */
  words: z.optional(short(500)),
});
export type About = z.infer<typeof About>;

export const FromElement = z.discriminatedUnion('do', [
  z.object({ do: z.literal('ready') }),
  z.object({ do: z.literal('broken'), why: z.optional(short(200)) }),
  z.object({ do: z.literal('size'), tall: z.number() }),
  z.object({ do: z.literal('open'), at: z.optional(place) }),
  z.object({ do: z.literal('at'), at: place, title: z.optional(short(200)) }),
  z.object({ do: z.literal('go'), to: room }),
  z.object({ do: z.literal('ask'), about: About }),
  z.object({ do: z.literal('doc'), ref, id: short(40) }),
  z.object({ do: z.literal('sound'), on: z.boolean() }),
  z.object({ do: z.literal('keep'), what: z.unknown() }),
  z.object({ do: z.literal('player'), ref, link: short(2000), box }),
  z.object({
    do: z.literal('player-do'),
    id: short(40),
    act: z.enum(['play', 'pause', 'seek', 'move', 'close']),
    at: z.optional(z.number()),
    box: z.optional(box),
  }),
  z.object({
    do: z.literal('change'),
    ref,
    set: z.record(short(300), z.unknown()),
    says: z.optional(short(80)),
  }),
  z.object({
    do: z.literal('give'),
    ref,
    file: z.instanceof(Blob),
    sort: z.enum(['picture', 'cut', 'ink', 'sound', 'model']),
  }),
  z.object({ do: z.literal('save-doc'), ref, body: z.unknown() }),
  z.object({ do: z.literal('read'), ref, link: short(2000) }),
  z.object({ do: z.literal('take'), ref, file: z.instanceof(Blob), name: short(200) }),
  z.object({
    do: z.literal('spot-is'),
    ref,
    at: short(300),
    box: z.optional(box),
  }),
]);
export type FromElement = z.infer<typeof FromElement>;

export const Hello = z.object({ hz: z.literal(1), do: z.literal('hello') });

/** Why something was refused, for an element to say in its own voice. */
export type Why = 'too-big' | 'not-allowed' | 'not-found' | 'busy' | 'full';

/** The most one file may weigh, given or taken. */
export const HAND_LIMIT = 20 * 1024 * 1024;
