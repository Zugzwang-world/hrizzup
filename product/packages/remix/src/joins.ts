import { same } from '@hrizzup/page';
import { at, isPlainObject } from './apply.ts';
import type { Desk } from './desk.ts';
import { allFrom, unjoin } from './fill.ts';
import { nameOfThing } from './names.ts';
import { isFrom, settleAll, sourcesOf } from './settle.ts';

/** "facts/place/city" as people would say it. */
const called = (from: string): string => {
  const names = from.split('/');
  if (names[0] === 'lists') return `the ${names[4] ?? 'list'} of an entry`;
  return names[1] === 'for' || names[1] === 'loves' ? 'words' : `the ${names.at(-1)}`;
};

/**
 * What a change to a fact, a name or a list does to everything that shows it. Where the place is gone, nothing is left behind
 * that leads there. Where what stands there now is longer than an element was made for, it stays joined and that is told.
 */
export function rejoin(desk: Desk): void {
  const stayed = (from: string) => same(at(desk.was, from), at(desk.page, from));
  for (const { id } of [...desk.page.things]) {
    const thing = desk.thing(id);
    const moved = allFrom(thing.fill).filter((from) => !stayed(from));
    if (!moved.length) continue;
    const name = nameOfThing(thing, desk.shelf);
    const gone = moved.filter((from) => at(desk.page, from) === undefined);
    if (gone.length) {
      desk.set(`things/${id}/fill`, unjoin(thing.fill, (from) => gone.includes(from)) ?? {});
      desk.notes.push(
        `${name.replace(/^./, (first) => first.toUpperCase())} showed ${[...new Set(gone.map(called))].join(' and ')}, which isn’t there any more.`,
      );
    }
    const { fill } = desk.thing(id);
    if (!isPlainObject(fill) || isFrom(fill)) continue;
    const record = desk.record(thing);
    const fits = settleAll(record.fill, fill, '', sourcesOf(desk.page, record));
    if ('no' in fits) desk.notes.push(`Look at ${name}: ${fits.no}`);
  }
}
