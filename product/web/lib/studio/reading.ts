import { type FileFacts, newId } from '@hrizzup/page';
import { Unread, type Unreadable } from '@/lib/reader/open.ts';
import { Closed, openPicture, type Read } from '@/lib/reader/read.ts';
import { type Looked, lookAt, type Place } from './files.ts';
import { Refusal, type Why } from './refusal.ts';
import type { Me, Store } from './store.ts';

/** What the studio does with an address somebody gave it (docs/design/reading.md): the plain line when it can't be read, and pictures. */

const SAYS: Record<Unreadable, [Why, string]> = {
  'no-address': ['shape', "That isn't a web address. One looks like mybakery.com."],
  refused: ['locked', "This place doesn't let us read. Add pictures and words by hand instead."],
  away: ['gone', 'Nothing answers at this address. Is it written right?'],
  slow: ['busy', 'This place takes too long to answer. Try again in a moment.'],
  'not-that': ['locked', 'There is nothing at this address that we can read.'],
};
/** Never what the place itself said: that isn't ours to repeat. */
export function asRefusal(error: unknown): unknown {
  if (error instanceof Closed) return new Refusal('locked', error.message);
  return error instanceof Unread ? new Refusal(...SAYS[error.why]) : error;
}

const MOST = 3;
/** Anything smaller is a sign or a face beside the words. */
const LEAST_WIDE = 240;

/**
 * Its pictures as files of their own, so that a page never shows one from somewhere else, where it could change or go. The ones no step
 * names are the first to go when that person's room is full. Whatever can't be had by `ends` is left out.
 */
export async function keepPictures(
  { store, me, files }: { store: Store; me: Me; files: Place },
  page: string,
  { pictures }: Pick<Read, 'pictures'>,
  ends: number,
): Promise<FileFacts[]> {
  const all = await Promise.all(
    pictures.slice(0, MOST).map(async (addresses) => {
      const id = newId('file');
      let looked: Looked | undefined;
      try {
        const bytes = await openPicture(addresses, ends);
        if (!bytes) return null;
        looked = await lookAt(files.objects, id, bytes, 'picture');
        if ((looked.facts.wide ?? 0) >= LEAST_WIDE) {
          const { facts, objects } = looked;
          await store.files.add(me, { id, page, sort: 'picture', bytes: facts.bytes });
          return await store.files.here(me, { id, page }, facts, objects);
        }
      } catch (error) {
        if (!(error instanceof Refusal))
          console.error(
            'studio: a picture was not kept:',
            error instanceof Error ? error.name : '',
          );
      }
      if (looked) await Promise.all(looked.objects.map((one) => files.objects.remove(one)));
      return null;
    }),
  );
  return all.filter((one) => one !== null);
}
