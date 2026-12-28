import { z } from 'zod';

/**
 * The words for changing a page. The same ones for our own code, a person's own AI through the door, a free AI in the browser,
 * and an answer that somebody pastes back. Every move becomes small steps with a way back (`moves`), and a line people read.
 *
 * The names of the fields mean the same everywhere: `on` is what it happens to, `what` is what it becomes, `where` is a place in
 * plain words, `said` is what the person said themselves.
 */
const on = z
  .string()
  .min(1)
  .max(80)
  .describe(
    'What it happens to: an id (t_…, b_…, l_…, r_…), or words like "the menu", "the photo", "it" for the last one',
  );
const where = z
  .string()
  .min(1)
  .max(160)
  .describe(
    'In plain words: "first", "last", "above t_…", "below the photo", "beside t_…", "in b_…", "full width", "half", "full screen", and for loose things "on t_…", "bigger", "turned a little". Several with commas.',
  );
const said = z
  .string()
  .min(2)
  .max(600)
  .describe('The person’s own words this comes from, copied as they said them. Never made up.');
const known = said
  .optional()
  .describe(
    'For what only they know (a day, a number, an entry, the page’s line): their own words',
  );
const says = z
  .string()
  .max(80)
  .optional()
  .describe('One line for the person, past tense, up to 80 letters: "Put the bread first"');
const value: z.ZodType<unknown> = z.unknown();
const named = z.record(z.string(), value);
const colours = z.array(z.string()).min(1).max(12);

export const GROUND_SORTS = ['plain', 'photo', 'paper', 'cloth', 'wood', 'wall', 'sky'] as const;
const ground = z
  .union([
    z.string().max(40),
    z.object({
      sort: z.enum(GROUND_SORTS).optional(),
      is: z.string().max(40).optional(),
      file: z.string().max(40).optional(),
      scale: z.number().optional(),
    }),
  ])
  .describe(
    'A name from the list of grounds ("linen", "brick", "plain"), or one of their own photos (f_…)',
  );

const dial = (says: string) => z.number().min(0).max(100).optional().describe(says);

const item = z.object({
  name: z.string().max(120).optional(),
  note: z.string().max(300).optional(),
  price: z.union([z.string().max(24), z.number()]).optional(),
  when: z.string().max(60).optional(),
  count: z.number().optional(),
  picture: z.string().max(40).optional(),
  link: z.string().max(2048).optional(),
  off: z.boolean().optional().describe('true: sold out, or not now'),
});

export const OWN = [
  'title',
  'words',
  'picture',
  'pictures',
  'cut',
  'ink',
  'link',
  'links',
  'list',
  'player',
  'sound',
  'facts',
  'day',
  'met',
] as const;

export const SHAPES = {
  put: z
    .object({
      do: z.literal('put'),
      what: z
        .string()
        .min(3)
        .max(80)
        .describe('An element from the shelf, like "small/eleven-left"'),
      where: where.optional(),
      fill: named.optional().describe('Its words, pictures and lists, by the names in its record'),
      look: named.optional().describe('Its own settings, by the names in its record'),
      from: z
        .string()
        .max(80)
        .optional()
        .describe('What to pour into it: a list (l_…) or a photo (f_…)'),
      said: known,
      says,
    })
    .describe('Puts an element from the shelf on the page'),
  own: z
    .object({
      do: z.literal('own'),
      what: z.enum(OWN).describe('One of the page’s own plain things'),
      where: where.optional(),
      text: z
        .string()
        .max(4000)
        .optional()
        .describe('The words, for a title, words, a link or a list’s heading'),
      fill: named.optional(),
      look: named.optional(),
      from: z
        .string()
        .max(80)
        .optional()
        .describe('For a list: which one (l_…). For a picture: f_…'),
      said: known,
      says,
    })
    .describe(
      'Puts one of the page’s own things on it: a title, words, a picture, a link, a list …',
    ),
  words: z
    .object({
      do: z.literal('words'),
      on: on.describe('Whose words. "page" for its name and line'),
      field: z
        .string()
        .max(80)
        .optional()
        .describe('Which of its fields. Left out: its main words. "back" is what stands behind it'),
      to: value.describe('The new words, or for another field its new value'),
      said: known,
      says,
    })
    .describe('Changes words, or any other field of one thing'),
  swap: z
    .object({
      do: z.literal('swap'),
      on,
      what: z
        .string()
        .min(3)
        .max(80)
        .describe('What it becomes: an element’s key or one of the own things'),
      fill: named.optional(),
      look: named.optional(),
      said: known,
      says,
    })
    .describe('Makes it something else and keeps what it holds: words, pictures, list'),
  pour: z
    .object({
      do: z.literal('pour'),
      from: z
        .string()
        .min(1)
        .max(80)
        .describe(
          'What is poured: a list (l_… or its name), a photo (f_…), "name", "line", "facts/phone", "facts/song"',
        ),
      on,
      as: z
        .string()
        .max(80)
        .optional()
        .describe('Which of its fields or recipes takes it, if more than one can'),
      says,
    })
    .describe(
      'Fills a thing from a list, a photo, a name or a fact. It stays joined: change the list and it changes too',
    ),
  list: z
    .object({
      do: z.literal('list'),
      on: on.optional().describe('Which list. Left out: a new one'),
      name: z.string().max(80).optional(),
      add: z
        .array(z.union([z.string().max(300), item]))
        .max(60)
        .optional(),
      change: z
        .array(item.extend({ on: z.string().max(120).describe('Which entry: its id or its name') }))
        .max(60)
        .optional(),
      drop: z.array(z.string().max(120)).max(60).optional(),
      order: z
        .array(z.string().max(120))
        .max(60)
        .optional()
        .describe('Entries in the order they should stand'),
      said: said.optional().describe('What the person said it from. Needed for anything new'),
      where: where.optional().describe('For a new list: where it should stand on the page'),
      says,
    })
    .describe('Makes or changes a list: what they offer, their dates, their songs'),
  band: z
    .object({
      do: z.literal('band'),
      on: on.optional().describe('Which band, or something that stands in it. Left out: a new one'),
      way: z
        .enum(['one', 'side', 'grid', 'strip', 'list', 'full', 'free'])
        .optional()
        .describe(
          'one under another, side by side, a grid, strip (in tall rows, from edge to edge of the part), a plain list, one thing filling the screen, loose (things lie freely)',
        ),
      wide: z.number().int().min(2).max(4).optional().describe('Columns on a laptop'),
      air: z.enum(['close', 'normal', 'far']).optional().describe('Room around things'),
      edge: z.enum(['page', 'window']).optional().describe('window: out to the edge of the screen'),
      ground: ground.optional().describe('What this part lies on, or "none" for the page’s own'),
      title: z.string().max(120).optional(),
      where: where.optional(),
      with: z
        .array(on)
        .max(12)
        .optional()
        .describe('Things that should stand in it, in this order'),
      says,
    })
    .describe('A page is bands from top to bottom. Makes one, changes one, or moves one'),
  place: z
    .object({ do: z.literal('place'), on, where, says })
    .describe(
      'Moves something, or makes it wider, bigger, smaller, turned. Brings back what was put aside',
    ),
  light: z
    .object({
      do: z.literal('light'),
      to: z
        .enum(['day', 'dusk', 'night', 'hour'])
        .optional()
        .describe('hour: day and night follow the owner’s clock'),
      night: dial('0 bright, 50 as it was made, 100 only lamps'),
      messy: dial('0 straight, 50 as it was made, 100 loose: angles, torn edges'),
      loud: dial('0 quiet, 50 as it was made, 100 loud'),
      worn: dial('0 new, 50 as it was made, 100 worn'),
      on: on.optional().describe('Only for this thing. Left out: the whole page'),
      says,
    })
    .describe('Turns the light and the dials'),
  look: z
    .object({
      do: z.literal('look'),
      on: on.optional().describe('Only for this thing. Left out: the whole page'),
      colours: colours
        .optional()
        .describe(
          'One to twelve colours like "#c8402a", the ground’s first. They are made readable for you',
        ),
      ground: ground.optional(),
      letters: z
        .string()
        .max(40)
        .optional()
        .describe(
          'How titles are made: plain, print, paint, chrome, glitter, bulbs, cut, sticker, pixels',
        ),
      cut: z.string().max(40).optional().describe('Which letters titles are made of'),
      text: z.string().max(40).optional().describe('The type of the words'),
      hand: z.string().max(40).optional().describe('Whose handwriting'),
      tie: z
        .string()
        .max(40)
        .optional()
        .describe('What holds things: bare, tape, pin, frame, clip, stitch'),
      set: named.optional().describe('A thing’s own settings, by the names in its record'),
      opens: z
        .string()
        .max(2048)
        .optional()
        .describe(
          'Where a tap on this thing leads: a further page (r_…), https://…, "talk" or "back"',
        ),
      says,
    })
    .describe('Changes how the page looks, or one thing'),
  piece: z
    .object({
      do: z.literal('piece'),
      on: on.describe('Out of what'),
      take: z
        .string()
        .max(120)
        .optional()
        .describe(
          'Which part: an entry’s name or id, "picture", "words". Left out: its picture, or its first words',
        ),
      where: where.optional(),
      says,
    })
    .describe(
      'Takes one part out of something and gives it a place of its own: one dish of the menu, one photo of an album',
    ),
  draw: z
    .object({
      do: z.literal('draw'),
      lines: z
        .array(
          z.object({
            pen: z.enum(['fine', 'brush', 'marker']).optional(),
            colour: z
              .number()
              .int()
              .min(0)
              .max(4)
              .optional()
              .describe('One of the page’s five: 2 is the ink, 3 the accent'),
            path: z.string().min(3).max(6000).describe('"x y x y …" on a sheet 1000 wide'),
          }),
        )
        .min(1)
        .max(120),
      tall: z.number().min(50).max(4000).optional().describe('How tall the sheet is, 1000 wide'),
      shows: z.string().max(200).optional().describe('What it is, for somebody who can’t see it'),
      where: where.optional(),
      says,
    })
    .describe('Draws something by hand, line by line'),
  away: z
    .object({
      do: z.literal('away'),
      on,
      keep: z
        .boolean()
        .optional()
        .describe('true: only put aside, nobody sees it and it can come back'),
      says,
    })
    .describe('Takes something away'),
  room: z
    .object({
      do: z.literal('room'),
      on: on.optional().describe('Which further page. Left out: a new one'),
      name: z.string().min(1).max(60).optional(),
      with: z.array(on).max(12).optional().describe('Things that move there'),
      says,
    })
    .describe('A further page of the website, with its own address'),
  fact: z
    .object({
      do: z.literal('fact'),
      fact: z.enum([
        'name',
        'line',
        'for',
        'loves',
        'hours',
        'place',
        'phone',
        'mail',
        'link',
        'song',
      ]),
      to: value.describe(
        'Hours: "Mon-Fri 07:00-16:00, Sat 8-12, Sun closed". A link: {"to":"https://…","says":"Instagram"}. A song: {"link","title","by"}',
      ),
      said,
      says,
    })
    .describe('Writes down something true about them. Only what they told you, with their words'),
} as const;

export type Word = keyof typeof SHAPES;
export const WORDS = Object.keys(SHAPES) as Word[];
export type SaidMove = { [W in Word]: z.infer<(typeof SHAPES)[W]> }[Word];
export type MoveOf<W extends Word> = Extract<SaidMove, { do: W }>;

/** What AIs call them when they don't look: `move` for `place`, `remove` for `away`. */
const WORDS_TOO: Readonly<Record<string, Word>> = {
  add: 'put',
  insert: 'put',
  create: 'put',
  new: 'put',
  text: 'words',
  write: 'words',
  edit: 'words',
  update: 'words',
  set: 'words',
  rename: 'words',
  replace: 'swap',
  change: 'swap',
  fill: 'pour',
  items: 'list',
  menu: 'list',
  section: 'band',
  row: 'band',
  move: 'place',
  resize: 'place',
  turn: 'place',
  dial: 'light',
  dials: 'light',
  style: 'look',
  colours: 'look',
  colors: 'look',
  paint: 'look',
  theme: 'look',
  extract: 'piece',
  take: 'piece',
  sketch: 'draw',
  remove: 'away',
  delete: 'away',
  drop: 'away',
  hide: 'away',
  page: 'room',
  facts: 'fact',
};
const FIELDS_TOO: Readonly<Record<string, string>> = {
  id: 'on',
  thing: 'on',
  target: 'on',
  element: 'what',
  is: 'what',
  key: 'what',
  kind: 'what',
  colors: 'colours',
  background: 'ground',
  position: 'where',
  at: 'where',
  place: 'where',
  into: 'on',
  font: 'text',
  why: 'says',
  items: 'add',
  quote: 'said',
};

const isObject = (one: unknown): one is Record<string, unknown> =>
  typeof one === 'object' && one !== null && !Array.isArray(one);

const readJson = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
};

/** Rights the small things people's AIs get wrong, before anything is checked. What it can't make out stays as it is. */
export function tidy(raw: unknown): unknown {
  if (!isObject(raw)) return raw;
  let one: Record<string, unknown> = { ...raw };
  // {"place": {"on": …}} instead of {"do": "place", "on": …}
  const names = Object.keys(one);
  const only = names.length === 1 ? (names[0] as string) : '';
  if (isObject(one[only]) && (Object.hasOwn(SHAPES, only) || Object.hasOwn(WORDS_TOO, only))) {
    one = { do: only, ...(one[only] as object) };
  }
  for (const name of ['move', 'action', 'type', 'op']) {
    if (one.do === undefined && typeof one[name] === 'string') {
      one.do = one[name];
      delete one[name];
    }
  }
  const word = typeof one.do === 'string' ? one.do.trim().toLowerCase() : '';
  const wants = Object.hasOwn(SHAPES, word)
    ? (word as Word)
    : Object.hasOwn(WORDS_TOO, word)
      ? (WORDS_TOO[word] as Word)
      : undefined;
  if (!wants) return one;
  one.do = wants;
  if (word === 'hide') one.keep = true;
  const shape = SHAPES[one.do as Word].shape as Record<string, unknown>;
  for (const [name, instead] of Object.entries(FIELDS_TOO)) {
    if (one[name] === undefined || name in shape || !(instead in shape)) continue;
    if (one[instead] === undefined) one[instead] = one[name];
    delete one[name];
  }
  if (one.do === 'put' && typeof one.what === 'string') {
    const own = one.what.replace(/^own\//, '');
    if ((OWN as readonly string[]).includes(own)) Object.assign(one, { do: 'own', what: own });
  }
  if (one.do === 'own' && typeof one.what === 'string') {
    if (one.what.includes('/') && !one.what.startsWith('own/')) one.do = 'put';
    else one.what = one.what.replace(/^own\//, '');
  }
  if (one.do === 'words' && one.to === undefined && one.text !== undefined) one.to = one.text;
  // apps that can't take free names send [{"field":"size","to":"big"}] for {"size":"big"}
  for (const name of ['fill', 'look', 'set']) {
    const pairs = one[name];
    if (!Array.isArray(pairs) || !pairs.length) continue;
    if (!pairs.every((pair) => isObject(pair) && typeof pair.field === 'string')) continue;
    one[name] = Object.fromEntries(
      pairs.map((pair) => [pair.field, 'to' in pair ? pair.to : pair.value]),
    );
  }
  // … and an object as words: "{\"to\":\"https://…\"}"
  if (one.do === 'fact' && typeof one.to === 'string' && one.to.trim().startsWith('{'))
    one.to = readJson(one.to) ?? one.to;
  if (one.do === 'light' && typeof one.light === 'string' && one.to === undefined)
    one.to = one.light;
  for (const name of ['night', 'messy', 'loud', 'worn', 'wide', 'tall']) {
    if (typeof one[name] === 'string' && /^\d+(\.\d+)?$/.test(one[name]))
      one[name] = Number(one[name]);
  }
  if (typeof one.says === 'string') one.says = [...one.says.trim()].slice(0, 80).join('');
  for (const [name, had] of Object.entries(one)) {
    // an empty line is a wish of its own where words are changed: take them away
    if (had === null || (had === '' && !(name === 'to' || name === 'title'))) delete one[name];
  }
  return one;
}

export type Read = { readonly ok: SaidMove } | { readonly no: string };

/** One move out of whatever came, or a plain line that says what is wrong and what it takes. */
export function readMove(raw: unknown): Read {
  const one = tidy(raw);
  if (!isObject(one) || typeof one.do !== 'string') {
    return { no: `Each move is an object with "do": one of ${WORDS.join(', ')}.` };
  }
  if (!Object.hasOwn(SHAPES, one.do)) {
    return {
      no: `There is no move called “${one.do.slice(0, 40)}”. There is: ${WORDS.join(', ')}.`,
    };
  }
  const shape = SHAPES[one.do as Word];
  const got = shape.safeParse(one);
  if (got.success) return { ok: got.data as SaidMove };
  const first = got.error.issues[0];
  const path = first?.path.join('/') ?? '';
  const { required = [] } = z.toJSONSchema(shape, { io: 'input', unrepresentable: 'any' });
  const needs = required.filter((name) => name !== 'do');
  return {
    no: `“${one.do}”${path ? `, ${path}` : ''}: ${plainly(first?.message ?? 'not understood')}.${needs.length ? ` It needs: ${needs.join(', ')}.` : ''}`,
  };
}

const plainly = (message: string) =>
  message
    .replace(/^Invalid input: expected (\w+), received undefined$/, 'is missing')
    .replace(/^Invalid input: expected (\w+), received (\w+)$/, 'takes a $1, not a $2')
    .replace(/^Invalid option: expected one of /, 'is one of ')
    .replace(/^Too big: expected string to have <=(\d+) characters$/, 'takes at most $1 letters')
    .replace(/\.$/, '');

/** The moves as JSON Schema, one shape for each word, for a door that takes it. */
export const moveSchema = () =>
  z.toJSONSchema(
    z.discriminatedUnion(
      'do',
      Object.values(SHAPES) as unknown as [typeof SHAPES.put, typeof SHAPES.own],
    ),
    { target: 'draft-7', io: 'input', unrepresentable: 'any' },
  );

/**
 * The same as one flat object, for models and apps that can't read a choice between shapes. Written from the shapes above, so
 * the two never differ: every field names the moves it belongs to.
 */
export function flatSchema(words: readonly Word[] = WORDS) {
  const fields: Record<string, { is: Record<string, unknown>; of: string[] }> = {};
  for (const word of words) {
    const { properties } = z.toJSONSchema(SHAPES[word], {
      target: 'draft-7',
      io: 'input',
      unrepresentable: 'any',
    }) as {
      properties: Record<string, Record<string, unknown>>;
    };
    for (const [name, field] of Object.entries(properties)) {
      if (name === 'do') continue;
      const had = fields[name];
      if (!had) {
        fields[name] = { is: { ...field }, of: [word] };
        continue;
      }
      had.of.push(word);
      if (
        JSON.stringify({ ...had.is, description: 0 }) !==
        JSON.stringify({ ...field, description: 0 })
      ) {
        // two meanings of one name: what it takes is told in words, and the move's own shape checks it
        had.is = {
          description: [had.is.description, field.description].filter(Boolean).join(' | '),
        };
      }
    }
  }
  return {
    type: 'object',
    required: ['do'],
    properties: {
      do: {
        type: 'string',
        enum: [...words],
        description: words.map((word) => `${word}: ${SHAPES[word].description}`).join('. '),
      },
      ...Object.fromEntries(
        Object.entries(fields).map(([name, { is, of }]) => [
          name,
          { ...is, description: `(${of.join(', ')}) ${is.description ?? ''}`.trim() },
        ]),
      ),
    },
  };
}
