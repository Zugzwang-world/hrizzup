import type { Json, Op, Page, Thing } from '@hrizzup/page';
import type { Act } from '../acts.ts';
import { called } from '../called.ts';
import type { Finding } from '../calls.ts';
import { fetchFirst, isLineOf } from '../first-words.ts';
import { fetchKnown } from '../known.ts';
import { type Fields, recordOf } from '../records.ts';
import { look, safe } from '../source.ts';

/** Something to look at before others see the page, with the step that mends it. */
export type Found = Finding & { act?: Act };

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

/** Asked of the page before it goes live. An element whose file doesn't come has nothing said about it. */
export async function findExamples(page: Page): Promise<Found[]> {
  await fetchKnown(page.things);
  const all = await Promise.all(
    page.things.map(async (thing): Promise<Found[]> => {
      const record = thing.hidden ? undefined : recordOf(thing);
      if (!record?.front) return [];
      const first = await fetchFirst(record).catch(() => undefined);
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
