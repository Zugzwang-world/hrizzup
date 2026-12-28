import {
  answersSchema,
  become,
  bytesOf,
  fit as check,
  clean,
  docId,
  fileFactsSchema,
  fileId,
  filesOf,
  jsonSchema,
  LIMITS,
  type Link,
  linkId,
  linkSchema,
  newCode,
  newId,
  type Page,
  pageId,
  pageSchema,
  parts,
  refSchema,
  roomId,
  type Step,
  sorted,
  stepSchema,
  thingId,
  withoutEmpty,
} from '@hrizzup/page';
import { z } from 'zod';
import { FILE_BYTES, look, PERSON_BYTES } from '../files.ts';
import { change, settle } from '../links.ts';
import { isNameFree, nameToPublish } from '../names.ts';
import { pageByCode, pageByName } from '../public.ts';
import { Refusal, WHYS, type Why } from '../refusal.ts';
import { addSteps, undoSteps } from '../steps.ts';
import type { LinkRow, PageRow } from '../store.ts';
import { guestSchema } from './b.ts';
import { type Context, define, later } from './define.ts';

const id = pageId;
const moment = z.string();
const line = (most: number) => z.string().trim().min(1).max(most);
const none = z.strictObject({});
const files = z.record(z.string(), fileFactsSchema);
/** The page as it came. The check says in plain words what doesn't fit, which a schema can't. */
const anyPage = z.custom<Page>((value) => typeof value === 'object' && value !== null);
/** Steps come out of the store as they went in. */
const step = z.custom<Step>((value) => stepSchema.safeParse(value).success);
const code = z.string().max(40);
const word = z.string().max(30).optional();

const added = z.object({
  rev: z.number(),
  refused: z.array(z.object({ ref: z.string(), why: z.enum(WHYS), says: z.string() })),
  steps: z.array(step),
  page: pageSchema.optional(),
  /** The files of the page, when it is answered whole or somebody else changed it. */
  files: files.optional(),
});

const card = z.object({
  id,
  name: z.string(),
  kind: pageSchema.shape.kind,
  sort: z.enum(['mine', 'gift', 'example']),
  rev: z.number(),
  touched: moment,
  claimed: z.boolean(),
  address: z.string().nullable(),
});

const linkView = linkSchema.extend({
  /** Where it leads, whole. Null for the main link of a page that isn't published yet. */
  address: z.string().nullable(),
  /** What came to the page since, and isn't on this link for that reason alone. */
  fresh: z.array(z.string()),
});

const publicPage = z.object({
  page: pageSchema,
  files,
  room: z.string(),
  name: z.string(),
  sort: z.enum(['main', 'private']),
  at: moment,
});

const talk = z.object({
  id: z.string(),
  name: z.string(),
  reach: z.string().optional(),
  turn: z.enum(['owner', 'writer']),
  met: z.string().optional(),
  blocked: z.boolean(),
  last: moment,
  messages: z.array(
    z.object({
      id: z.string(),
      side: z.enum(['owner', 'writer']),
      body: z.string(),
      about: z.object({ id: z.string(), title: z.string() }).optional(),
      at: moment,
    }),
  ),
});

const remix = z.object({
  slug: z.string(),
  sort: z.enum(['element', 'look', 'thing', 'light', 'way', 'page']),
  name: z.string(),
  says: z.string(),
  by: z.string().optional(),
  still: z.string().optional(),
  /** What it was remixed from, nearest first. */
  from: z.array(z.object({ slug: z.string(), name: z.string(), by: z.string().optional() })),
});

const feature = z.object({
  place: z.number(),
  part: z.enum(['journey', 'here', 'others']),
  says: z.string(),
  to: z.string(),
  page: pageSchema,
  files,
});

const gift = z.object({
  to: z.string(),
  from: z.string(),
  words: z.string().optional(),
  day: z.string().optional(),
});

const meeting = z.object({
  id: z.string(),
  name: z.string(),
  line: z.string(),
  reach: z.string().optional(),
  day: z.string(),
  place: z.string().optional(),
  page: z.string().optional(),
  state: z.enum(['waits', 'shown', 'away']),
  back: z.boolean(),
  at: moment,
});

const addressOf = (context: Context, name: string | undefined) =>
  name === undefined ? null : `${context.origin}/${name}`;

/** Where a page stands, if this account has published it. */
async function nameAt(context: Context, row: Pick<PageRow, 'id' | 'account'>) {
  const at = row.account === null ? null : await context.store.live.of(row.account);
  return at?.page === row.id ? at.name : undefined;
}

/** A page's links with what is new settled in, the main one made the first time somebody asks. */
async function linksOf(context: Context, row: PageRow, page: Page): Promise<LinkRow[]> {
  const kept = await context.store.links.list(context.me, row.id);
  const main: LinkRow[] = kept.some((one) => one.sort === 'main')
    ? []
    : [
        {
          id: newId('link'),
          name: 'My page',
          sort: 'main',
          shows: { hide: [], rooms: null },
          made: new Date().toISOString(),
          known: parts(page),
          fresh: [],
        },
      ];
  return [...main, ...kept].map((one) => settle(one, page));
}

const viewOf = (context: Context, name: string | undefined, row: LinkRow) => {
  const { known: _, ...link } = row;
  const address =
    link.sort === 'main' ? addressOf(context, name) : `${context.origin}/link/${link.code}`;
  return { ...link, address };
};

async function linkOf(context: Context, page: string, link: string) {
  const row = await context.store.pages.get(context.me, page);
  const found = (await context.store.links.list(context.me, page)).find((one) => one.id === link);
  if (!found) throw new Refusal('gone', 'This link is gone.');
  return { row, found };
}

/** Somebody else's steps can bring files the caller hasn't seen. */
async function withFiles<T extends { page?: Page }>(context: Context, page: string, answer: T) {
  return answer.page
    ? { ...answer, files: await context.store.files.of(context.me, page) }
    : answer;
}

export const a = {
  'page.start': define({
    may: 'anybody',
    in: z.strictObject({
      page: anyPage,
      answers: answersSchema.nullable().optional(),
      sort: z.enum(['mine', 'gift']).optional(),
    }),
    out: z.object({ id, rev: z.number(), page: pageSchema }),
    async run(context, { page, answers = null, sort = 'mine' }) {
      const start = clean(page);
      const known = await context.store.files.facts(filesOf(start));
      const stop = check(start, context.shelf, { files: { has: (one) => one in known } }).find(
        (one) => one.stop,
      );
      if (stop) throw new Refusal(stop.code as Why, stop.says);
      const row = { id: newId('page'), page: start, started: answers, sort };
      await context.store.pages.start({ ...context.me, secret: context.own() }, row);
      return { id: row.id, rev: 0, page: start };
    },
  }),

  'page.mine': define({
    may: 'anybody',
    in: none,
    out: z.object({ pages: z.array(card) }),
    async run(context) {
      const rows = await context.store.pages.list(context.me);
      const pages = rows.map(async (row) => ({
        id: row.id,
        name: row.page.name,
        kind: row.page.kind,
        sort: row.sort,
        rev: row.rev,
        touched: row.touched,
        claimed: row.account !== null,
        address: addressOf(context, await nameAt(context, row)),
      }));
      return { pages: await Promise.all(pages) };
    },
  }),

  'page.get': define({
    may: 'owner',
    in: z.strictObject({ id }),
    out: z.object({
      id,
      page: pageSchema,
      rev: z.number(),
      /** The newest steps, for undo. */
      steps: z.array(step),
      files,
      stills: z.record(z.string(), z.string()),
      address: z.string().nullable(),
      claimed: z.boolean(),
      sort: z.enum(['mine', 'gift', 'example']),
    }),
    async run(context, input) {
      const { store, me } = context;
      const row = await store.pages.get(me, input.id);
      // Whoever opens a draft keeps it for another two weeks.
      if (me.secret !== null) context.own();
      const { steps } = await store.steps.list(me, input.id);
      const own = await store.files.of(me, input.id);
      return {
        id: row.id,
        page: row.page,
        rev: row.rev,
        steps: steps.filter((one) => one.n <= row.rev).slice(-100),
        files: { ...(await store.files.facts(filesOf(row.page))), ...own },
        stills: {},
        address: addressOf(context, await nameAt(context, row)),
        claimed: row.account !== null,
        sort: row.sort,
      };
    },
  }),

  'steps.add': define({
    may: 'owner',
    in: z.strictObject({
      id,
      base: z.number().int().min(0),
      // Each is read on its own, so one that can't be read doesn't hold up the others.
      steps: z.array(z.unknown()).max(500),
    }),
    out: added,
    async run(context, { id: page, base, steps }) {
      const { store, me, shelf } = context;
      return withFiles(context, page, await addSteps(store, me, page, base, steps, shelf));
    },
  }),

  'steps.since': define({
    may: 'owner',
    in: z.strictObject({ id, rev: z.number().int().min(0), screen: refSchema }),
    out: z.object({
      rev: z.number(),
      steps: z.array(step),
      page: pageSchema.optional(),
      files: files.optional(),
      here: z.object({
        screens: z.number(),
        ai: guestSchema.optional(),
      }),
    }),
    async run(context, input) {
      const { store, me } = context;
      const here = await store.presence.seen(me, input.id, input.screen);
      const row = await store.pages.get(me, input.id);
      if (row.rev === input.rev) return { rev: row.rev, steps: [], here };
      const steps = await store.steps.since(me, input.id, input.rev);
      const answer = steps
        ? { rev: steps.at(-1)?.n ?? row.rev, steps }
        : { rev: row.rev, steps: [], page: row.page };
      return { ...answer, here, files: await store.files.of(me, input.id) };
    },
  }),

  'steps.list': define({
    may: 'owner',
    in: z.strictObject({ id, before: z.number().int().optional() }),
    out: z.object({
      /** Up to 200, oldest first. */
      steps: z.array(step),
      /** The page as it was before the first of all, when that one is here. */
      start: pageSchema.optional(),
    }),
    async run({ store, me }, input) {
      const { first, steps } = await store.steps.list(me, input.id);
      const until = steps.filter((one) => input.before === undefined || one.n < input.before);
      const some = until.slice(-200);
      return { steps: some, ...(some.length === until.length ? { start: first } : {}) };
    },
  }),

  'steps.undo': define({
    may: 'owner',
    in: z.union([
      z.strictObject({ id, base: z.number().int().min(0), n: z.number().int().min(1) }),
      z.strictObject({ id, base: z.number().int().min(0), of: refSchema }),
      z.strictObject({ id, base: z.number().int().min(0), ai: z.literal(true) }),
    ]),
    out: added,
    async run(context, { id: page, base, ...which }) {
      const { store, me, shelf } = context;
      return withFiles(context, page, await undoSteps(store, me, page, base, which, shelf));
    },
  }),

  'files.send': define({
    may: 'owner',
    in: z.strictObject({
      id,
      sort: z.enum(['picture', 'cut', 'ink', 'sound', 'model']),
      bytes: z.number().int().min(1),
      type: z.string().max(100),
      /** The browser's own name for it, so the page can hold it while it is still coming, and what it already knows about it. */
      file: fileId.optional(),
      wide: z.number().int().min(1).max(20_000).optional(),
      tall: z.number().int().min(1).max(20_000).optional(),
      small: z
        .string()
        .max(4000)
        .regex(/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/)
        .optional(),
    }),
    out: z.object({
      file: fileId,
      /** Where the browser puts the bytes, with exactly these headers. */
      put: z.object({ url: z.string(), headers: z.record(z.string(), z.string()) }),
    }),
    async run({ store, me }, input) {
      if (input.bytes > FILE_BYTES) throw new Refusal('full', 'A file can weigh 20 MB.');
      const here = Object.values(await store.files.of(me, input.id));
      const all = here.reduce((sum, one) => sum + one.bytes, input.bytes);
      if (all > PERSON_BYTES) {
        throw new Refusal('full', 'Your files weigh 100 MB together. Take one off first.');
      }
      const { id: page, sort, bytes, type, wide, tall, small, file = newId('file') } = input;
      const facts = {
        ...{ id: file, sort, bytes, url: '' },
        ...(wide && tall ? { wide, tall } : {}),
        ...(small ? { small } : {}),
      };
      // The same file named twice is one that came through while its answer got lost.
      if (!(file in (await store.files.of(me, page)))) {
        await store.files.add(me, { id: file, page, sort, bytes, type, facts });
      }
      return { file, put: { url: `/api/studio/put/${file}`, headers: { 'Content-Type': type } } };
    },
  }),

  'files.done': define({
    may: 'owner',
    in: z.strictObject({ id, file: fileId }),
    out: z.object({ file: fileFactsSchema }),
    async run({ store, me, files: shelf }, input) {
      const row = await store.files.get(me, input.file);
      if (row.page !== input.id) throw new Refusal('gone', 'This file is gone.');
      if (row.state === 'here') return { file: row.facts };
      const facts = await look(shelf, row.id, row.sort);
      await store.files.here(me, row.id, facts);
      return { file: facts };
    },
  }),

  'docs.add': define({
    may: 'owner',
    in: z.strictObject({ id, body: jsonSchema }),
    out: z.object({ doc: docId }),
    async run({ store, me }, input) {
      if (bytesOf(input.body) > LIMITS.docBytes) {
        throw new Refusal('full', 'This is longer than we can keep in one piece.');
      }
      const doc = newId('doc');
      await store.docs.add(me, input.id, doc, sorted(input.body));
      return { doc };
    },
  }),

  'docs.get': define({
    may: 'anybody',
    in: z.strictObject({ doc: docId }),
    out: z.object({ body: jsonSchema }),
    run: async ({ store, me }, input) => ({ body: await store.docs.get(me, input.doc) }),
  }),

  'read.link': later(
    'owner',
    z.strictObject({ id, to: z.string().max(2000) }),
    z.object({
      sort: z.enum(['song', 'film', 'shop', 'place', 'words', 'picture']),
      title: z.string(),
      by: z.string().optional(),
      words: z.string().optional(),
      pictures: z.array(z.string()),
      player: z.string().optional(),
    }),
  ),

  'stills.want': later(
    'owner',
    z.strictObject({ id }),
    z.object({ stills: z.record(z.string(), z.string()), coming: z.array(thingId) }),
  ),

  'page.publish': define({
    may: 'signed-in-owner',
    in: z.strictObject({ id, name: z.string().max(80).optional(), says: line(80).optional() }),
    out: z.object({ name: z.string(), address: z.string(), v: z.number(), at: moment }),
    async run(context, input) {
      const { store, me, shelf } = context;
      const row = await store.pages.get(me, input.id);
      const account = me.account as string;
      const had = await store.live.of(account);
      const name = await nameToPublish(store, input.name ?? had?.name ?? row.page.name, account);
      const page = withoutEmpty(row.page, shelf);
      const used = await store.files.facts(filesOf(page));
      const stop = check(page, shelf, { files: { has: (one) => one in used } }).find(
        (one) => one.stop,
      );
      if (stop) throw new Refusal(stop.code as Why, stop.says);
      const links = await linksOf(context, row, row.page);
      const says = input.says ?? 'Published';
      const { v, at } = await store.versions.publish(me, row.id, {
        name,
        page,
        files: used,
        says,
        links,
      });
      return { name, address: `${context.origin}/${name}`, v, at };
    },
  }),

  'page.versions': define({
    may: 'owner',
    in: z.strictObject({ id }),
    out: z.object({
      versions: z.array(
        z.object({
          v: z.number(),
          at: moment,
          says: z.string(),
          live: z.boolean(),
          page: pageSchema,
          files,
        }),
      ),
    }),
    async run({ store, me }, input) {
      const row = await store.pages.get(me, input.id);
      const at = row.account === null ? null : await store.live.of(row.account);
      const versions = await store.versions.list(me, input.id);
      return {
        versions: versions
          .map((one) => ({ ...one, live: at?.page === row.id && at.v === one.v }))
          .reverse(),
      };
    },
  }),

  'page.back': define({
    may: 'owner',
    in: z.strictObject({ id, base: z.number().int().min(0), v: z.number().int() }),
    out: added,
    async run(context, input) {
      const { store, me, shelf } = context;
      const version = (await store.versions.list(me, input.id)).find((one) => one.v === input.v);
      if (!version) throw new Refusal('gone', 'This version is gone.');
      const row = await store.pages.get(me, input.id);
      const ops = become(row.page, version.page);
      // One step for each op: a whole page is more than one step may carry.
      const of = newId('turn');
      const says = 'Brought back an older version';
      const steps = ops.map((op) => ({
        ref: newId('step'),
        of,
        says,
        ops: [op],
        by: { who: 'hand' },
      }));
      const done = await addSteps(store, me, input.id, input.base, steps, shelf, { isOurs: true });
      return withFiles(context, input.id, done);
    },
  }),

  'page.hide': later('signed-in-owner', z.strictObject({ id }), none),

  'name.free': define({
    may: 'anybody',
    in: z.strictObject({ name: z.string().max(80) }),
    out: z.object({ name: z.string(), free: z.boolean(), others: z.array(z.string()) }),
    run: ({ store, me }, input) => isNameFree(store, input.name, me.account),
  }),

  /** What stands at `/<name>`, exactly as a visitor gets it. */
  'page.read': define({
    may: 'anybody',
    in: z.strictObject({ name: z.string().max(40), word }),
    out: publicPage,
    async run({ store, shelf }, input) {
      const found = await pageByName(store, shelf, input.name, input.word);
      if (!found) throw new Refusal('gone', "There's no page here.");
      return found;
    },
  }),

  /** What stands at `/link/<code>`, exactly as whoever has it gets it. */
  'links.read': define({
    may: 'anybody',
    in: z.strictObject({ code, word }),
    out: publicPage,
    async run({ store, shelf }, input) {
      const found = await pageByCode(store, shelf, input.code, input.word);
      if (!found) throw new Refusal('gone', "This link isn't open.");
      return found;
    },
  }),

  'page.hand': later(
    'owner',
    z.strictObject({ id }),
    z.object({ code: z.string(), address: z.string(), ends: moment }),
  ),
  'page.take': later('signed-in', z.strictObject({ code }), z.object({ id })),

  'ai.invite': later(
    'owner',
    z.strictObject({ id }),
    z.object({ code: z.string(), ends: moment, door: z.string() }),
  ),
  'ai.let': later('owner', z.strictObject({ id, in: z.boolean() }), none),
  'ai.end': later('owner', z.strictObject({ id }), none),
  'ai.paste': later(
    'owner',
    z.strictObject({ id, base: z.number().int().min(0), text: z.string().max(200_000) }),
    added.extend({ unread: z.array(z.string()) }),
  ),

  'talk.send': later(
    'anybody',
    z.strictObject({
      to: z.string().max(40),
      body: line(500),
      name: line(80).optional(),
      reach: line(200).optional(),
      about: z.strictObject({ id: z.string().max(80), title: z.string().max(200) }).optional(),
      check: z.string().max(4000).optional(),
    }),
    z.object({ talk: z.string() }),
  ),
  'talk.pile': later('signed-in', none, z.object({ talks: z.array(talk) })),
  'talk.answer': later(
    'signed-in',
    z.strictObject({ talk: z.string().max(80), body: line(500) }),
    z.object({ talk }),
  ),
  'talk.block': later(
    'signed-in',
    z.strictObject({ talk: z.string().max(80), on: z.boolean() }),
    none,
  ),
  'talk.throw': later('signed-in', z.strictObject({ talk: z.string().max(80) }), none),

  'market.list': later(
    'anybody',
    z.strictObject({
      sort: remix.shape.sort.optional(),
      job: z.string().max(60).optional(),
      mood: z.string().max(60).optional(),
      colour: z.string().max(60).optional(),
      /** The page it is for: what goes with it stands first. */
      id: id.optional(),
      after: z.string().max(120).optional(),
    }),
    z.object({ things: z.array(remix), next: z.string().optional() }),
  ),
  'market.one': later(
    'anybody',
    z.strictObject({ slug: z.string().max(120) }),
    z.object({ thing: remix, made: z.array(remix), body: jsonSchema }),
  ),
  'market.offer': later(
    'signed-in-owner',
    z.strictObject({
      id,
      sort: z.enum(['look', 'thing', 'light', 'way', 'page']),
      thing: thingId.optional(),
      name: line(80),
      says: z.string().max(300),
    }),
    z.object({ slug: z.string() }),
  ),
  'market.yes': later(
    'admin',
    z.strictObject({ slug: z.string().max(120), yes: z.boolean() }),
    none,
  ),
  'market.take': later(
    'owner',
    z.strictObject({
      id,
      base: z.number().int().min(0),
      slug: z.string().max(120),
      band: z.string().max(40).optional(),
    }),
    added,
  ),

  'wall.get': later('anybody', none, z.object({ features: z.array(feature) })),
  'wall.feature': later(
    'admin',
    z.strictObject({
      place: z.number().int().min(0).max(999),
      part: feature.shape.part,
      /** A page's name, a gift's code or a remix; null takes away what stands there. */
      what: z.string().max(120).nullable(),
      says: z.string().max(200),
    }),
    none,
  ),

  'links.list': define({
    may: 'owner',
    in: z.strictObject({ id }),
    out: z.object({ links: z.array(linkView) }),
    async run(context, input) {
      const { store, me } = context;
      const row = await store.pages.get(me, input.id);
      const links = await linksOf(context, row, row.page);
      // From now on the owner has seen what is new, so it is only shown when they say so.
      for (const link of links) await store.links.put(me, input.id, link);
      const name = await nameAt(context, row);
      return { links: links.map((link) => viewOf(context, name, link)) };
    },
  }),

  'links.make': define({
    may: 'owner',
    in: z.strictObject({
      id,
      name: line(60),
      hide: z.array(z.string().max(120)).max(8000).optional(),
      rooms: z.array(roomId).nullable().optional(),
      ends: z.iso.datetime({ offset: true }).optional(),
    }),
    out: z.object({ link: linkView }),
    async run(context, input) {
      const { store, me } = context;
      const row = await store.pages.get(me, input.id);
      const kept = await store.links.list(me, input.id);
      if (kept.filter((one) => one.sort === 'private').length >= LIMITS.privateLinks) {
        throw new Refusal('full', 'A page can have 50 links. Throw one away first.');
      }
      const link: LinkRow = {
        id: newId('link'),
        name: input.name,
        sort: 'private',
        code: newCode(),
        shows: { hide: [...new Set(input.hide ?? [])], rooms: input.rooms ?? null },
        ...(input.ends === undefined ? {} : { ends: input.ends }),
        made: new Date().toISOString(),
        known: parts(row.page),
        fresh: [],
      };
      await store.links.put(me, input.id, link);
      return { link: viewOf(context, await nameAt(context, row), link) };
    },
  }),

  'links.set': define({
    may: 'owner',
    in: z.strictObject({
      id,
      link: linkId,
      name: line(60).optional(),
      /** Everything this link hides from now on. */
      hide: z.array(z.string().max(120)).max(8000).optional(),
      rooms: z.array(roomId).nullable().optional(),
      ends: z.iso.datetime({ offset: true }).nullable().optional(),
      off: z.boolean().optional(),
      /** A new address. The old one is dead at once. */
      renew: z.literal(true).optional(),
    }),
    out: z.object({ link: linkView }),
    async run(context, { id: page, link, renew, ...to }) {
      const { row, found } = await linkOf(context, page, link);
      if (found.sort === 'main' && (renew || to.ends)) {
        throw new Refusal('locked', 'Your main link keeps its address. You can close it instead.');
      }
      const next = { ...change(found, row.page, to), ...(renew ? { code: newCode() } : {}) };
      await context.store.links.put(context.me, page, next);
      return { link: viewOf(context, await nameAt(context, row), next) };
    },
  }),

  /** Closes a link, or throws a private one away for good. */
  'links.off': define({
    may: 'owner',
    in: z.strictObject({ id, link: linkId, away: z.boolean().optional() }),
    out: none,
    async run(context, { id: page, link, away }) {
      const { found } = await linkOf(context, page, link);
      if (away && found.sort === 'main') {
        throw new Refusal('locked', "Your main link can be closed, but it can't be thrown away.");
      }
      if (away) await context.store.links.drop(context.me, page, link);
      else
        await context.store.links.put(context.me, page, { ...found, off: true } satisfies Link &
          LinkRow);
      return {};
    },
  }),

  'gift.make': later(
    'owner',
    z.strictObject({
      id,
      to: line(80),
      from: line(80),
      words: z.string().max(1000).optional(),
      day: z.iso.date().optional(),
    }),
    z.object({ code: z.string(), address: z.string() }),
  ),
  'gift.open': later(
    'anybody',
    z.strictObject({ code }),
    z.object({ gift, kept: z.boolean(), page: pageSchema, files }),
  ),
  'gift.keep': later(
    'signed-in',
    z.strictObject({ code, name: z.string().max(80) }),
    z.object({ id }),
  ),

  'meet.code': later(
    'signed-in',
    z.strictObject({ renew: z.literal(true).optional() }),
    z.object({ code: z.string(), address: z.string() }),
  ),
  'meet.leave': later(
    'anybody',
    z.strictObject({
      code,
      line: line(280),
      day: z.iso.date(),
      name: line(80).optional(),
      reach: line(200).optional(),
      place: line(120).optional(),
      check: z.string().max(4000).optional(),
    }),
    z.object({ meeting: z.string() }),
  ),
  'meet.list': later('signed-in', none, z.object({ meetings: z.array(meeting) })),
  'meet.yes': later(
    'signed-in',
    z.strictObject({ meeting: z.string().max(80) }),
    z.object({ meeting }),
  ),
  'meet.away': later('signed-in', z.strictObject({ meeting: z.string().max(80) }), none),

  'print.make': later(
    'owner',
    z.strictObject({
      id,
      link: linkId.optional(),
      what: z.enum(['flyer', 'cards', 'share']),
      turn: z.number().int().optional(),
    }),
    z.object({ pdf: z.string().nullable(), picture: z.string() }),
  ),
} as const;
