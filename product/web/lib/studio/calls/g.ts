import { randomBytes } from 'node:crypto';
import {
  factsSchema,
  fileFactsSchema,
  fileId,
  linkId,
  type Op,
  pageId,
  thingId,
} from '@hrizzup/page';
import { waitUntil } from '@vercel/functions';
import { z } from 'zod';
import {
  answered,
  CODE_FOR,
  codeFor,
  hashOfCode,
  invited,
  ownedBy,
  replied,
  rested,
} from '../../door/invite.ts';
import { readBack, textFor } from '../../door/paste.ts';
import { byOwner, changed, ended } from '../../door/record.ts';
import { LASTS_MS, readLink, readText } from '../../reader/read.ts';
import { allow, type Often } from '../allow.ts';
import { FILE_BYTES, type Looked, look, type Place } from '../files.ts';
import { codeAt, type Quick } from '../quick.ts';
import { asRefusal, keepPictures } from '../reading.ts';
import { isNotHere, Refusal } from '../refusal.ts';
import { signature } from '../secret.ts';
import type { Me } from '../store.ts';
import { sweep } from '../sweep.ts';
import { define, later } from './define.ts';

/** Files, photographs, a person's own AI, reading a link and print. */

const id = pageId;
const moment = z.string();
const none = z.strictObject({});
/** The time their browser runs on, such as Europe/London: what their AI writes down as opening hours is meant in it. */
const zone = z.string().max(60).optional();
const address = z.string().min(1).max(2000);
/** The page a file is for, or null while there is none yet: photographs come before the page on the way in. */
const forPage = pageId.nullable();

/** Far more than anybody sends by hand; a machine that sends files without end stops here. */
const FILES_OFTEN = { most: 300, seconds: 600 };
/** Somebody else's server answers each one. */
const READS_OFTEN = { most: 20, seconds: 3600, mustCount: true } as const;
async function notTooOften(purpose: string, from: string, often: Often) {
  const answer = await allow(purpose, from, often);
  if (answer.allowed) return;
  const minutes = Math.ceil(answer.retryAfterSeconds / 60);
  const when = minutes > 1 ? `${minutes} minutes` : 'a minute';
  throw new Refusal('slow-down', `That was a lot at once. Try again in ${when}.`);
}
/** Whoever is signed in counts for themselves: in a café, or on a phone's network, hundreds share one address. */
const whoAsks = ({ me, from }: { me: Me; from: string }): string =>
  me.account ? signature('person', me.account).toString('base64url').slice(0, 32) : from;

/** Without Redis nobody can come in. */
function needed(quick: Quick | null): Quick {
  if (!quick) throw isNotHere();
  return quick;
}

const NO_PICTURE = "We couldn't fetch this picture. Save it, then add it like a photo of yours.";
const ITS_PAGE_BEGAN = 'Your photo is nearly there. One more moment.';
const away = ({ objects }: Place, looked: Looked) =>
  Promise.all(looked.objects.map((object) => objects.remove(object)));
const isGone = () => new Refusal('gone', 'This file is gone. Send it again.');

export const g = {
  /**
   * A file on its way. Its browser names it, so the page can hold it at once; asked again with the same name, it is the same file and a
   * fresh address. What the browser says about it is only believed until the file is here. A browser that has nothing of ours yet
   * waits for the answer to its first one before it sends the next: with that comes the cookie that all of them are kept by.
   */
  'files.send': define({
    may: 'anybody',
    in: z.strictObject({
      id: forPage,
      file: fileId,
      sort: z.enum(['picture', 'cut', 'ink', 'sound', 'model']),
      bytes: z.number().int().min(1),
      /** What the browser calls it. Often nothing for a 3D file. */
      type: z.string().max(100),
      wide: z.number().int().positive().optional(),
      tall: z.number().int().positive().optional(),
      small: z.string().max(4000).optional(),
    }),
    out: z.object({
      /** Where the browser puts the bytes, with exactly these headers. */
      put: z.object({ url: z.string(), headers: z.record(z.string(), z.string()) }),
    }),
    async run({ store, me, own, files, from }, { id: page, file, sort, bytes, type }) {
      if (!files) throw isNotHere();
      await notTooOften('studio-files', from, FILES_OFTEN);
      if (bytes > FILE_BYTES) throw new Refusal('full', 'A file can weigh 20 MB.');
      const who = page === null ? { ...me, secret: own() } : me;
      await store.files.add(who, { id: file, page, sort, bytes });
      const kind = /^[\w.+-]+\/[\w.+-]+$/.test(type) ? type : 'application/octet-stream';
      return { put: await files.inbox.address(file, kind, bytes) };
    },
  }),

  /**
   * The bytes are there: they are looked at, and what comes out is what everybody sees. Asked again, or twice at the same time, it
   * answers the same. A photo given before there is a page belongs to the page once that is begun: from then on it is asked for with
   * the page's id, and a call that was still under way without one is told `busy`.
   */
  'files.done': define({
    may: 'anybody',
    in: z.strictObject({ id: forPage, file: fileId }),
    out: z.object({ file: fileFactsSchema }),
    async run({ store, me, files, from }, { id: page, file }) {
      if (!files) throw isNotHere();
      if (page !== null) await store.pages.owns(me, page);
      const row = (await store.files.known(me, [file]))[file];
      if (!row || row.sort === 'doc') throw isGone();
      if (row.facts) return { file: row.facts };
      await notTooOften('studio-looks', from, FILES_OFTEN);
      let looked: Looked | undefined;
      try {
        looked = await look(files, file, row.sort);
        const { facts, objects } = looked;
        const kept = await store.files.here(me, { id: file, page }, facts, objects);
        if (kept.url !== facts.url) await away(files, looked);
        waitUntil(files.inbox.clear(file));
        return { file: kept };
      } catch (error) {
        if (!(error instanceof Refusal)) throw error;
        // It isn't ours to keep: nothing of this look stays. Somebody quicker may have finished the file meanwhile.
        if (looked) await away(files, looked);
        const now = (await store.files.known(me, [file]))[file];
        if (now?.facts) return { file: now.facts };
        if (looked && now && page === null) throw new Refusal('busy', ITS_PAGE_BEGAN);
        throw error;
      } finally {
        waitUntil(sweep(store.trash, files.objects));
      }
    },
  }),

  /**
   * A public address, read for its owner: a song, a film, something for sale, a place. They see all of it and tap what is right; until
   * then nothing of it is on the page. Its pictures are files already, ready to be named by a step.
   */
  'read.link': define({
    may: 'owner',
    in: z.strictObject({ id, to: address }),
    out: z.object({
      sort: z.enum(['song', 'film', 'shop', 'place', 'words', 'picture']),
      /** The address to keep. */
      to: z.string(),
      title: z.string(),
      by: z.string().optional(),
      words: z.string().optional(),
      /** Who plays it on the page, after a tap: "Spotify". */
      player: z.string().optional(),
      price: z.string().optional(),
      place: factsSchema.shape.place,
      phone: factsSchema.shape.phone,
      /** Seven days from Monday, as `facts.hours.week`. Whose clock it is, the page doesn't say. */
      week: z.array(z.array(z.tuple([z.string(), z.string()]))).optional(),
      pictures: z.array(fileFactsSchema),
    }),
    async run({ store, me, files, from }, { id: page, to }) {
      await notTooOften('studio-reads', whoAsks({ me, from }), READS_OFTEN);
      const ends = Date.now() + LASTS_MS;
      const read = await readLink(to, ends).catch((error) => {
        throw asRefusal(error);
      });
      const pictures = files ? await keepPictures({ store, me, files }, page, read, ends) : [];
      if (read.sort === 'picture' && pictures.length === 0) throw new Refusal('locked', NO_PICTURE);
      return { ...read, pictures };
    },
  }),

  /** What stands at a public address, as it was written there: for an element that makes something of it. */
  'read.text': define({
    may: 'owner',
    in: z.strictObject({ id, to: address }),
    out: z.object({ to: z.string(), sort: z.enum(['page', 'data', 'words']), body: z.string() }),
    async run({ me, from }, { to }) {
      await notTooOften('studio-reads', whoAsks({ me, from }), READS_OFTEN);
      return readText(to).catch((error) => {
        throw asRefusal(error);
      });
    },
  }),

  'stills.want': later(
    'owner',
    z.strictObject({ id }),
    z.object({ stills: z.record(z.string(), z.string()), coming: z.array(thingId) }),
  ),

  /** A code for this page's owner to give to their AI. It stays the same as long as somebody can come in with it. */
  'ai.invite': define({
    may: 'owner',
    in: z.strictObject({ id, zone }),
    out: z.object({ code: z.string(), until: moment, door: z.string() }),
    async run({ me, quick, origin }, { id: page, zone: here }) {
      const kept = needed(quick);
      const nonce = randomBytes(12).toString('base64url');
      const invite = await changed(kept, page, (had, now) => ({
        ...invited(had && ownedBy(had, me), me, nonce, now),
        ...(here ? { zone: here } : {}),
      }));
      if (!invite) throw isNotHere();
      const code = codeFor(page, invite.nonce);
      await kept.put(codeAt(hashOfCode(code)), page, CODE_FOR);
      return {
        code,
        until: new Date(invite.until).toISOString(),
        door: `${origin}/api/v1/connect`,
      };
    },
  }),
  /** Somebody's AI knocked: in, or not now. `name` is the one the person saw asking. */
  'ai.let': define({
    may: 'owner',
    in: z.strictObject({ id, yes: z.boolean(), name: z.string().max(60).optional() }),
    out: none,
    async run({ me, quick }, { id: page, yes, name }) {
      const kept = needed(quick);
      const invite = await byOwner(kept, page, me, (one, now) => answered(one, yes, now, name));
      // The code lasts as long as whoever has just come in with it.
      if (invite?.in)
        await kept.put(codeAt(hashOfCode(codeFor(page, invite.nonce))), page, CODE_FOR);
      return {};
    },
  }),
  /** It may look and tell, but changes nothing until it is told to go on. */
  'ai.rest': define({
    may: 'owner',
    in: z.strictObject({ id, on: z.boolean() }),
    out: none,
    async run({ me, quick }, { id: page, on }) {
      await byOwner(needed(quick), page, me, (invite) => rested(invite, on));
      return {};
    },
  }),
  'ai.answer': define({
    may: 'owner',
    in: z.strictObject({ id, question: z.string().max(60), answer: z.string().max(100) }),
    out: none,
    async run({ me, quick }, { id: page, question, answer }) {
      await byOwner(needed(quick), page, me, (invite) => replied(invite, question, answer));
      return {};
    },
  }),
  'ai.end': define({
    may: 'owner',
    in: z.strictObject({ id }),
    out: none,
    async run({ quick }, { id: page }) {
      await ended(needed(quick), page);
      return {};
    },
  }),
  /** For an AI that can't come in: everything it needs to know in one text of about `most` letters. */
  'ai.text': define({
    may: 'owner',
    asksFirst: true,
    in: z.strictObject({
      id,
      wish: z.string().max(4000),
      for: z.enum(['paste', 'free']),
      most: z.number().int().min(4000).max(60_000),
    }),
    out: z.object({ text: z.string() }),
    async run({ store, me, shelf }, { id: page, ...wanted }) {
      return { text: textFor(await store.pages.get(me, page), shelf, wanted) };
    },
  }),
  /** The changes in whatever came back. Nothing is kept by asking: the browser puts them on the page. */
  'ai.paste': define({
    may: 'owner',
    asksFirst: true,
    in: z.strictObject({ id, text: z.string().max(200_000), zone }),
    out: z.object({
      steps: z.array(
        z.object({
          ops: z.custom<Op[]>((value) => Array.isArray(value)),
          says: z.string(),
        }),
      ),
      /** One line for each that couldn't be used. */
      left: z.array(z.string()),
      /** What it said to the person. Missing when there was no answer in it at all. */
      words: z.string().optional(),
    }),
    async run({ store, me, shelf }, { id: page, text, zone: here }) {
      return readBack(await store.pages.get(me, page), shelf, text, here);
    },
  }),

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
