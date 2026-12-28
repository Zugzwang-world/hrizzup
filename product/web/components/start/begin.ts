import {
  type FileFacts,
  type Answers as Given,
  isObject,
  type Json,
  type JsonObject,
  newId,
  type Op,
  type Page,
  pathOf,
} from '@hrizzup/page';
import { type Caller, call as realCall } from '@/lib/studio/call.ts';
import type { Answers } from './answers.ts';

type Held = Readonly<Record<string, FileFacts>>;
/** A place on the page that waits for a photo: the photo's name on this device, and the one it is sent and kept by. */
type Place = { at: string; photo: string; file: string };

/** The page without the photos that only lie on this device, and where each of them goes. */
export function setAside(page: Page, held: Held): { page: Page; places: Place[] } {
  const places: Place[] = [];
  const names = new Map(Object.keys(held).map((photo) => [photo, newId('file')]));
  const walk = (value: Json, path: readonly (string | number)[]): Json => {
    if (Array.isArray(value)) {
      return value.map((one, at) =>
        walk(one, [...path, isObject(one) && typeof one.id === 'string' ? one.id : at]),
      );
    }
    if (!isObject(value)) return value;
    const left: JsonObject = {};
    for (const [name, one] of Object.entries(value)) {
      const file = typeof one === 'string' && names.get(one);
      if (file) {
        places.push({ at: pathOf(...path, name), photo: one as string, file });
      } else left[name] = walk(one, [...path, name]);
    }
    return left;
  };
  return { page: walk(page as unknown as Json, []) as unknown as Page, places };
}

/** The longest one request may take before somebody is told, instead of being left waiting. */
const PATIENCE = 30_000;
const soon = () => ({ signal: AbortSignal.timeout(PATIENCE) });

/** Sends one photo under the name it has from now on, and answers whether it is there. Sent again, it is the same file. */
async function send(id: string, file: string, photo: FileFacts, call: Caller): Promise<boolean> {
  const blob = await (await fetch(photo.url)).blob();
  const about = { id, file, sort: 'picture', bytes: blob.size, type: blob.type } as const;
  const asked = await call('files.send', about, soon());
  if (!asked.ok) return false;
  const { url, headers } = asked.put;
  const put = await fetch(url, { method: 'PUT', headers, body: blob, ...soon() });
  if (!put.ok) return false;
  return (await call('files.done', { id, file }, soon())).ok;
}

/** A page that is kept, and where it goes on. With `again`, a photo of theirs didn't arrive: that tries once more. */
export type Begun = { to: string; again?: () => Promise<Begun> };

/** Sends the photos and sets each in its places. */
async function fill(
  id: string,
  base: number,
  places: readonly Place[],
  held: Held,
  call: Caller,
): Promise<Begun> {
  const sending = new Map(places.map(({ file, photo }) => [file, held[photo]]));
  const sent = await Promise.all(
    [...sending].map(async ([file, facts]) =>
      facts && (await send(id, file, facts, call).catch(() => false)) ? file : null,
    ),
  );
  const ops = places
    .filter(({ file }) => sent.includes(file))
    .map(({ at, file }): Op => ({ do: 'set', at, to: file }));
  const step = { ref: newId('step'), says: 'Your photo', ops };
  const added = ops.length > 0 && (await call('steps.add', { id, base, steps: [step] }, soon()));
  const set = added && added.ok && added.refused.length === 0;
  const left = set ? places.filter(({ file }) => !sent.includes(file)) : places;
  const to = `/studio?page=${id}`;
  if (left.length === 0) return { to };
  return { to, again: () => fill(id, set ? added.rev : base, left, held, call) };
}

/**
 * Makes the chosen page a draft of this person's own. No account is needed. Their photos follow: when one doesn't come through, its
 * place stays empty and the page is there all the same. Throws, with the line to show, when the page itself couldn't be kept.
 */
export async function begin(
  whole: Page,
  answers: Answers,
  held: Held,
  call: Caller = realCall,
): Promise<Begun> {
  const { page, places } = setAside(whole, held);
  const started = await call(
    'page.start',
    {
      page,
      answers: { told: {}, ...answers, files: [] } satisfies Given,
      sort: answers.gift ? 'gift' : 'mine',
    },
    soon(),
  );
  if (!started.ok) throw new Error(started.says);
  return fill(started.id, started.rev, places, held, call);
}
