import {
  answersSchema,
  bytesOf,
  fit as check,
  clean,
  docId,
  docsOf,
  fileFactsSchema,
  fileId,
  filesOf,
  type Json,
  jsonSchema,
  LIMITS,
  type Link,
  linkId,
  linkSchema,
  mended,
  newCode,
  newId,
  oneLine,
  type Page,
  pageId,
  pageSchema,
  refSchema,
  type Step,
  sorted,
  stepSchema,
  thingId,
  withoutEmpty,
} from '@hrizzup/page';
import { z } from 'zod';
import { FILE_BYTES, look, PERSON_BYTES } from '../files.ts';
import { linkSeen } from '../links.ts';
import { isNameFree, nameToPublish } from '../names.ts';
import { pageByCode, pageByName } from '../public.ts';
import { isNotHere, Refusal, WHYS, type Why } from '../refusal.ts';
import { addSteps, bringBack, undoSteps } from '../steps.ts';
import { type PageRow, STEPS_OPENED, type Version } from '../store.ts';
import { guestSchema } from './b.ts';
import { type Context, define, later } from './define.ts';

const id = pageId;
const moment = z.string();
const line = (most: number) => z.string().transform(oneLine).pipe(z.string().min(1).max(most));
const none = z.strictObject({});
/** How much of the history comes in one piece. */
const STEPS_LISTED = 200;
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

/** A link as its owner sees it. `isOn` in `@hrizzup/page` reads `show`, `hide` and `news`. */
const linkView = linkSchema.extend({
  code: linkSchema.shape.code.unwrap().nullable(),
  ends: linkSchema.shape.ends.unwrap().nullable(),
  off: z.boolean(),
  /** The whole address, ready to be copied; empty for the main link of a page that isn't published. */
  address: z.string(),
});
const switches = linkSchema.shape.show;
/** What the edge doesn't clear by itself in minutes ends within an hour. */
const SLOW = 'It can take a few minutes, and at most an hour, until';
/** A line for the person when it is done and yet not as they would expect: visitors may see the old page for a while, say. */
const note = z.string().optional();
const noteOf = (...lines: (string | false)[]) => {
  const said = lines.filter((one) => one !== false).join(' ');
  return said === '' ? {} : { note: said };
};

const publicPage = z.object({
  page: pageSchema,
  files,
  room: z.string(),
  base: z.string(),
  sort: z.enum(['main', 'private']),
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

/** Where a page stands, if it is published. */
const addressOf = ({ origin }: Context, { live }: Pick<PageRow, 'live'>) =>
  live ? `${origin}/${live.name}` : null;

/** The main link is the page's own address: some things can only be done to a private one. */
function mustBePrivate(links: readonly Link[], id: string, says: string) {
  if (links.find((one) => one.id === id)?.sort === 'main') throw new Refusal('locked', says);
}

/** Refuses a page that can't be seen by others yet, with the first thing that is in the way. */
async function mayBeSeen({ store, me, shelf }: Context, row: PageRow) {
  const missing = filesOf(row.page).filter((one) => !Object.hasOwn(row.files, one));
  if (missing.length > 0) {
    const coming = Object.values(await store.files.known(me, missing));
    if (coming.some((one) => one.state === 'coming')) {
      throw new Refusal('busy', 'A photo is still on its way. Publish again in a moment.');
    }
  }
  const page = withoutEmpty(row.page, shelf);
  const has = (one: string) => Object.hasOwn(row.files, one);
  const stop = check(page, shelf, { files: { has } }).find((one) => one.stop);
  if (stop) throw new Refusal(stop.code as Why, stop.says);
}

/** A page others are changing while it is published is looked at again, so often. */
const TURNS = 4;
/** What one answer holds of older versions, in bytes: the newest that fit. */
const VERSIONS_BYTES = 3_000_000;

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
      const start = clean(mended(page));
      const me = { ...context.me, secret: context.own() };
      const known = await context.store.files.known(me, [
        ...new Set([...filesOf(start), ...docsOf(start), ...(answers?.files ?? [])]),
      ]);
      const stop = check(start, context.shelf, { files: { has: (one) => one in known } }).find(
        (one) => one.stop,
      );
      if (stop) throw new Refusal(stop.code as Why, stop.says);
      if (docsOf(start).some((one) => !(one in known))) {
        throw new Refusal('gone', 'A long text on this page is gone.');
      }
      // What they gave on the way in and stands nowhere yet is this page's too.
      const files = (answers?.files ?? []).filter((one) => one in known);
      const row = { id: newId('page'), page: start, started: mended(answers), sort, files };
      await context.store.pages.start(me, row);
      return { id: row.id, rev: 0, page: start };
    },
  }),

  'page.mine': define({
    may: 'anybody',
    in: none,
    out: z.object({ pages: z.array(card) }),
    async run(context) {
      const { store, me } = context;
      // What this browser began before signing in goes with the person from now on.
      if (me.account !== null && me.secret !== null) await store.pages.keep(me);
      const rows = await store.pages.list(me);
      const pages = rows.map((row) => ({
        id: row.id,
        name: row.name,
        kind: row.kind,
        sort: row.sort,
        rev: row.rev,
        touched: row.touched,
        claimed: row.isKept,
        address: addressOf(context, row),
      }));
      return { pages };
    },
  }),

  'page.get': define({
    may: 'owner',
    asksFirst: true,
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
      const { row, steps } = await store.pages.open(me, input.id, STEPS_OPENED);
      // Whoever opens a draft keeps it for as long again, and once they are signed in, on every machine of theirs.
      if (me.secret !== null) context.own();
      const isTheirs = me.account !== null && me.secret !== null;
      if (!row.isKept && isTheirs) await store.pages.keep(me);
      return {
        id: row.id,
        page: row.page,
        rev: row.rev,
        steps,
        files: row.files,
        stills: {},
        address: addressOf(context, row),
        claimed: row.isKept || isTheirs,
        sort: row.sort,
      };
    },
  }),

  'steps.add': define({
    may: 'owner',
    asksFirst: true,
    in: z.strictObject({
      id,
      base: z.number().int().min(0),
      // Each is read on its own, so one that can't be read doesn't hold up the others.
      steps: z.array(z.unknown()).max(500),
    }),
    out: added,
    run: ({ store, me, shelf }, { id: page, base, steps }) =>
      addSteps(store, me, page, base, steps, shelf),
  }),

  'steps.since': define({
    may: 'owner',
    asksFirst: true,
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
      const news = await store.steps.since(me, input.id, input.rev);
      const here = await store.presence.seen(me, input.id, input.screen);
      if (news.rev === input.rev) return { rev: news.rev, steps: [], here };
      return { ...news, here };
    },
  }),

  /** The history. Any moment of it is the page as it is now, taken back step by step with each one's `back`. */
  'steps.list': define({
    may: 'owner',
    asksFirst: true,
    in: z.strictObject({ id, before: z.number().int().optional() }),
    out: z.object({
      /** Up to 200, oldest first. */
      steps: z.array(step),
      /** The number of the oldest that is still kept: no more come before it. */
      oldest: z.number().nullable(),
    }),
    run: ({ store, me }, input) =>
      store.steps.list(me, input.id, input.before ?? null, STEPS_LISTED),
  }),

  'steps.undo': define({
    may: 'owner',
    asksFirst: true,
    in: z.union([
      z.strictObject({ id, base: z.number().int().min(0), n: z.number().int().min(1) }),
      z.strictObject({ id, base: z.number().int().min(0), of: refSchema }),
      z.strictObject({ id, base: z.number().int().min(0), ai: z.literal(true) }),
    ]),
    out: added,
    run: ({ store, me, shelf }, { id: page, base, ...which }) =>
      undoSteps(store, me, page, base, which, shelf),
  }),

  'files.send': define({
    may: 'owner',
    in: z.strictObject({
      id,
      sort: z.enum(['picture', 'cut', 'ink', 'sound', 'model']),
      bytes: z.number().int().min(1),
      type: z.string().max(100),
    }),
    out: z.object({
      file: fileId,
      /** Where the browser puts the bytes, with exactly these headers. */
      put: z.object({ url: z.string(), headers: z.record(z.string(), z.string()) }),
    }),
    async run({ store, me, files: shelf }, input) {
      if (!shelf) throw isNotHere();
      if (input.bytes > FILE_BYTES) throw new Refusal('full', 'A file can weigh 20 MB.');
      const here = Object.values((await store.pages.get(me, input.id)).files);
      const all = here.reduce((sum, one) => sum + one.bytes, input.bytes);
      if (all > PERSON_BYTES) {
        throw new Refusal('full', 'Your files weigh 100 MB together. Take one off first.');
      }
      const file = newId('file');
      const { id: page, sort, bytes, type } = input;
      await store.files.add(me, { id: file, page, sort, bytes });
      return { file, put: { url: `/api/studio/put/${file}`, headers: { 'Content-Type': type } } };
    },
  }),

  'files.done': define({
    may: 'owner',
    in: z.strictObject({ id, file: fileId }),
    out: z.object({ file: fileFactsSchema }),
    async run({ store, me, files: shelf }, input) {
      if (!shelf) throw isNotHere();
      const row = (await store.files.known(me, [input.file]))[input.file];
      if (!row || row.sort === 'doc') throw new Refusal('gone', 'This file is gone.');
      if (row.facts) return { file: row.facts };
      const facts = await look(shelf, row.id, row.sort);
      const at = { id: row.id, page: input.id };
      return { file: await store.files.here(me, at, facts, [`studio/${row.id}/all`]) };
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
    in: z.strictObject({
      id,
      /** Its address. Left out: where it stands, or the person's own. */
      name: z.string().max(80).optional(),
      /** The person said yes to taking down the other page that stands there (`why: 'taken'`). */
      replace: z.boolean().optional(),
      says: line(80).optional(),
    }),
    out: z.object({ name: z.string(), address: z.string(), v: z.number(), at: moment, note }),
    async run(context, { id: page, replace = false, ...input }) {
      const { store, me, shelf } = context;
      const { links } = await store.links.list(me, page);
      const isClosed = links.some((one) => one.sort === 'main' && one.off);
      for (let turn = 0; turn < TURNS; turn += 1) {
        const row = await store.pages.get(me, page);
        if (!row.isKept) await store.pages.keep(me);
        // The page's name becomes the name of the address too, which the database keeps in one tidy line.
        const title = oneLine(row.page.name);
        if (title === '') throw new Refusal('shape', 'Your page needs a name first.');
        if (title !== row.page.name) {
          const ops = [{ do: 'set', at: 'name', to: title }];
          const step = { ref: newId('step'), says: 'Tidied the name', ops, by: { who: 'code' } };
          await addSteps(store, me, page, row.rev, [step], shelf);
          continue;
        }
        await mayBeSeen(context, row);
        const name = await nameToPublish(store, me, input.name, row);
        const what = { rev: row.rev, name, replace, says: input.says ?? null };
        const placed = await store.versions.publish(me, page, what);
        if (!placed?.live) continue;
        const isClear = await context.clear(placed.purge);
        const { v, at } = placed.live;
        return {
          name: placed.live.name,
          address: `${context.origin}/${placed.live.name}`,
          v,
          at,
          ...noteOf(
            isClosed && 'Your main link is closed, so nobody sees it there until you open it.',
            !isClear && `It is live. ${SLOW} everybody sees it.`,
          ),
        };
      }
      throw new Refusal('busy', 'Somebody is changing this page right now. Publish it once more.');
    },
  }),

  /** What was published, newest first: as many as one answer holds, and whether there are older ones. */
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
      more: z.boolean(),
    }),
    async run({ store, me }, input) {
      const { live } = await store.pages.get(me, input.id);
      const versions: (Omit<Version, 'says' | 'rev'> & { says: string; live: boolean })[] = [];
      let bytes = 0;
      for (const { v } of await store.versions.list(me, input.id)) {
        const version = await store.versions.get(me, input.id, v).catch((error: unknown) => {
          // Somebody published meanwhile, and the oldest made room.
          if (error instanceof Refusal && error.why === 'gone') return null;
          throw error;
        });
        if (!version) continue;
        const { page, files, at, says } = version;
        bytes += bytesOf(page) + bytesOf(files as unknown as Json);
        if (versions.length > 0 && bytes > VERSIONS_BYTES) return { versions, more: true };
        versions.push({ v, at, says: says ?? 'Published', live: live?.v === v, page, files });
      }
      return { versions, more: false };
    },
  }),

  'page.back': define({
    may: 'owner',
    in: z.strictObject({ id, base: z.number().int().min(0), v: z.number().int() }),
    out: added,
    async run({ store, me, shelf }, input) {
      const { page } = await store.versions.get(me, input.id, input.v);
      return bringBack(store, me, input.id, input.base, page, shelf);
    },
  }),

  /** Takes a page off its address, and with it everything its private links open; or puts it back as it was. */
  'page.hide': define({
    may: 'signed-in-owner',
    in: z.strictObject({ id, off: z.boolean() }),
    out: z.object({ note }),
    async run({ store, me, clear }, input) {
      const { purge } = await store.versions.hide(me, input.id, input.off);
      const isClear = await clear(purge);
      const says = input.off
        ? `It is off. ${SLOW} nobody sees it.`
        : `It is back. ${SLOW} all see it.`;
      return noteOf(!isClear && says);
    },
  }),

  'name.free': define({
    may: 'anybody',
    in: z.strictObject({ name: z.string().max(80) }),
    out: z.object({ name: z.string(), free: z.boolean(), others: z.array(z.string()) }),
    run: ({ store, me }, input) => isNameFree(store, input.name, me),
  }),

  /** What stands at `/<name>`, exactly as a visitor gets it. */
  'page.read': define({
    may: 'anybody',
    in: z.strictObject({ name: z.string().max(40), word }),
    out: publicPage,
    async run(context, input) {
      const found = await pageByName(context, input.name, input.word ?? null);
      if ('other' in found) throw new Refusal('gone', "There's no page here.");
      const { account: _, ...seen } = found;
      return seen;
    },
  }),

  /** What stands at `/link/<code>`, exactly as whoever has it gets it. */
  'links.read': define({
    may: 'anybody',
    in: z.strictObject({ code, word }),
    out: publicPage,
    async run(context, input) {
      const found = await pageByCode(context, input.code, input.word ?? null);
      if (found === 'closed') throw new Refusal('gone', "This link isn't open.");
      if (found === 'no-room') throw new Refusal('gone', "This page isn't here.");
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

  /** The main one first. */
  'links.list': define({
    may: 'owner',
    asksFirst: true,
    in: z.strictObject({ id }),
    out: z.object({ links: z.array(linkView) }),
    async run({ store, me, origin }, input) {
      const { links, live } = await store.links.list(me, input.id);
      return { links: links.map((link) => linkSeen(link, origin, live?.name ?? null)) };
    },
  }),

  'links.make': define({
    may: 'owner',
    asksFirst: true,
    in: z.strictObject({
      id,
      name: line(60),
      /** Both sides as they stood on the screen: what is in neither isn't shown. */
      show: switches,
      hide: switches,
      ends: z.iso.datetime({ offset: true }).optional(),
    }),
    out: z.object({ link: linkView }),
    async run({ store, me, origin }, { id: page, ends, ...input }) {
      const link = await store.links.make(me, page, {
        ...input,
        show: input.show.filter((key) => !input.hide.includes(key)),
        id: newId('link'),
        code: newCode(),
        ...(ends === undefined ? {} : { ends }),
      });
      return { link: linkSeen(link, origin, null) };
    },
  }),

  /** Holds for visitors at once, without publishing. */
  'links.set': define({
    may: 'owner',
    asksFirst: true,
    in: z.strictObject({
      id,
      link: linkId,
      name: line(60).optional(),
      /** Only what was just switched, so two people at it at once lose nothing. */
      show: switches.optional(),
      hide: switches.optional(),
      ends: z.iso.datetime({ offset: true }).nullable().optional(),
      off: z.boolean().optional(),
      /** A new address. The old one opens nothing from then on. */
      renew: z.literal(true).optional(),
    }),
    out: z.object({ link: linkView, note }),
    async run(context, { id: page, link: which, renew, ...change }) {
      const { store, me, origin } = context;
      const { links, live } = await store.links.list(me, page);
      if (renew || change.ends) {
        const says = 'Your main link keeps its address. You can close it instead.';
        mustBePrivate(links, which, says);
      }
      const { link, purge } = await store.links.set(me, page, which, {
        ...change,
        ...(renew ? { code: newCode() } : {}),
      });
      const isClear = await context.clear(purge);
      const name = live?.name ?? null;
      return {
        link: linkSeen(link, origin, name),
        ...noteOf(!isClear && `Done. ${SLOW} everybody sees it.`),
      };
    },
  }),

  /** Throws a private link away for good. The main one can only be closed (`links.set`, `off`). */
  'links.off': define({
    may: 'owner',
    asksFirst: true,
    in: z.strictObject({ id, link: linkId }),
    out: none,
    async run({ store, me }, { id: page, link }) {
      const says = "Your main link can be closed, but it can't be thrown away.";
      mustBePrivate((await store.links.list(me, page)).links, link, says);
      await store.links.drop(me, page, link);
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
