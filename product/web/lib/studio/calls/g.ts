import { fileFactsSchema, fileId, linkId, pageId, stepSchema, thingId } from '@hrizzup/page';
import { waitUntil } from '@vercel/functions';
import { z } from 'zod';
import { allow, type Often } from '../allow.ts';
import { FILE_BYTES, type Looked, look, type Place } from '../files.ts';
import { isNotHere, Refusal } from '../refusal.ts';
import { sweep } from '../sweep.ts';
import { define, later } from './define.ts';

/** Files, photographs, a person's own AI, reading a link and print. */

const id = pageId;
const moment = z.string();
const none = z.strictObject({});
/** The page a file is for, or null while there is none yet: photographs come before the page on the way in. */
const forPage = pageId.nullable();

/** Far more than anybody sends by hand; a machine that sends files without end stops here. */
const FILES_OFTEN = { most: 300, seconds: 600 };
async function notTooOften(purpose: string, from: string, often: Often) {
  const { allowed } = await allow(purpose, from, often);
  if (!allowed)
    throw new Refusal('slow-down', 'That was a lot at once. Try again in a few minutes.');
}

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

  'ai.invite': later(
    'owner',
    z.strictObject({ id }),
    z.object({ code: z.string(), ends: moment, door: z.string() }),
  ),
  'ai.let': later('owner', z.strictObject({ id, in: z.boolean() }), none),
  'ai.end': later('owner', z.strictObject({ id }), none),
  'ai.paste': later(
    'owner',
    z.strictObject({ id, text: z.string().max(200_000) }),
    z.object({ steps: z.array(stepSchema), left: z.array(z.string()), words: z.string() }),
  ),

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
