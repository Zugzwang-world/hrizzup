import { apply, type Json, newId, type Op, type Page, type Thing } from '@hrizzup/page';
import type { Act } from '../acts.ts';
import { called } from '../called.ts';
import type { Finding } from '../calls.ts';
import { fetchFirst, isLineOf } from '../first-words.ts';
import { fetchKnown } from '../known.ts';
import { type Fields, recordOf } from '../records.ts';
import { look, safe } from '../source.ts';
import { emptyOne, isEmpty } from './mend.ts';

/** Something to look at before others see the page, with the step that mends it. */
export type Found = Finding & {
  act?: Act;
  /** Keeps what stands there now, as its owner's own. */
  keep?: Act;
};

type Lines = { in: string; ids: string[] };

/** The lines of an element's lists that stand on the page as the element brought them: invented, and nobody has changed them. */
export function examplesIn(
  thing: Pick<Thing, 'id' | 'fill'>,
  fields: Fields,
  first: Json | undefined,
  above: readonly string[] = [],
): Lines[] {
  return Object.entries(fields).flatMap(([name, field]): Lines[] => {
    const parts = [...above, name];
    if (field.kind === 'group') return examplesIn(thing, field.fields, first, parts);
    const lines = field.kind === 'list' ? look(thing.fill as Json, parts) : undefined;
    if (!Array.isArray(lines)) return [];
    const ids = lines.flatMap((line) =>
      isLineOf(look(first, parts), line) ? [String((line as { id: Json }).id)] : [],
    );
    return ids.length > 0
      ? [{ in: `things/${thing.id}/fill/${parts.map(safe).join('/')}`, ids }]
      : [];
  });
}

const isGroup = (value: Json | undefined): value is { [key: string]: Json } =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** What stands there, all of it: their own words, and the example's where they have written none. */
function asItStands(first: Json, now: Json | undefined): Json {
  if (Array.isArray(first)) {
    if (Array.isArray(now) && now.length > 0) return now;
    // Each line gets a name of its own: it is theirs now, and nobody calls it an example again.
    return first.map((one) => (isGroup(one) && 'id' in one ? { ...one, id: newId('item') } : one));
  }
  if (!isGroup(first) || !isGroup(now)) return now === undefined ? first : now;
  const all = { ...now };
  for (const [key, one] of Object.entries(first)) all[key] = asItStands(one, now[key]);
  return all;
}

/** An element's example as its owner's own words, in one step. Nothing when others still wouldn't see it afterwards. */
export function keepAsItIs(page: Page, thing: Thing, first: { [key: string]: Json }): Act | null {
  const ops = Object.entries(first).map(
    ([key, one]): Op => ({
      do: 'set',
      at: `things/${thing.id}/fill/${safe(key)}`,
      to: asItStands(one, look(thing.fill as Json, [key])),
    }),
  );
  if (ops.length === 0) return null;
  const after = apply(page, ops).page;
  const there = after.things.find((one) => one.id === thing.id);
  if (!there || isEmpty(after, there)) return null;
  return { ops, says: `Kept ${called(thing)} as it stands` };
}

/** Asked of the page before it goes live. An element whose file doesn't come has nothing said about its example. */
export async function findExamples(page: Page): Promise<Found[]> {
  await fetchKnown(page.things);
  const all = await Promise.all(
    page.things.map(async (thing): Promise<Found[]> => {
      const record = thing.hidden ? undefined : recordOf(thing);
      if (!record?.front) return [];
      const first = await fetchFirst(record).catch(() => undefined);
      if (isEmpty(page, thing)) {
        const keep = first && keepAsItIs(page, thing, first);
        if (!keep) return [emptyOne(thing)];
        const says = `${called(thing)} still shows only its example, so nobody else will see it.`;
        return [{ ...emptyOne(thing), says, keep }];
      }
      const lines = examplesIn(thing, record.fill, first);
      const count = lines.reduce((sum, one) => sum + one.ids.length, 0);
      if (count === 0) return [];
      const name = called(thing);
      return [
        {
          code: 'example',
          id: thing.id,
          says: `${name} still has ${count === 1 ? 'a line that is only an example' : `${count} lines that are only examples`}.`,
          stop: false,
          act: {
            ops: lines.flatMap((one) => one.ids.map((id): Op => ({ do: 'drop', in: one.in, id }))),
            says: `Took the examples out of ${name}`,
          },
        },
      ];
    }),
  );
  return all.flat();
}
