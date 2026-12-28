import {
  isEmpty as holdsNothing,
  land,
  newId,
  type Page,
  type Thing,
  withoutEmpty,
} from '@hrizzup/page';
import { type Act, takeOff } from '../acts.ts';
import { called } from '../called.ts';
import type { Finding } from '../calls.ts';
import { knownOf } from '../known.ts';
import { recordOf } from '../records.ts';
import { thingOf } from '../thing.ts';

type Shelf = Parameters<typeof holdsNothing>[2];
const shelf: Shelf = { get: (is, ver) => knownOf({ is, ver }) as ReturnType<Shelf['get']> };

/** Whether nobody else sees a thing, since it is still without what it needs: the server's own rule. */
export const isEmpty = (page: Page, thing: Thing): boolean => holdsNothing(page, thing, shelf);

/** The page as others see it: without what still holds nothing. */
export const asSeen = (page: Page): Page => withoutEmpty(page, shelf);

/** Our own things. What an element still needs is said together with its example (`examples.ts`). */
export const emptyThings = (page: Page): Finding[] =>
  page.things
    .filter((thing) => !thing.hidden && !recordOf(thing)?.front && isEmpty(page, thing))
    .map(emptyOne);

export const emptyOne = (thing: Thing): Finding => ({
  code: 'empty',
  id: thing.id,
  says: `Nothing stands in ${called(thing)} yet, so nobody will see it.`,
  stop: false,
});

/** The one step that mends a finding, or nothing when only its owner can. */
export function mend(page: Page, finding: Finding): Act | null {
  const thing = finding.id ? thingOf(page, finding.id) : undefined;
  if (!thing) return null;
  if (finding.code === 'empty' || finding.code === 'gone') return takeOff(page, thing.id);
  if (finding.code === 'covered') {
    const { at: _at, ...flat } = thing;
    const room = page.bands.find((band) => band.id === thing.band)?.room ?? '';
    return {
      ops: land(page, { ...flat, at: thing.at } as Thing, { below: thing.band, room }, () =>
        newId('band'),
      ),
      says: `Put ${called(thing)} beside the others`,
    };
  }
  return null;
}
