import { land, newId, type Page, resolve, type Thing } from '@hrizzup/page';
import { type Act, takeOff } from '../acts.ts';
import { called } from '../called.ts';
import type { Finding } from '../calls.ts';
import { recordOf } from '../records.ts';
import { thingOf } from '../thing.ts';

/** What a thing still needs before anybody else sees it, by the keys its record names. */
export function isEmpty(page: Page, thing: Thing): boolean {
  const record = recordOf(thing);
  if (!record || record.starts.length === 0) return false;
  const fill = resolve(page, thing) as { [key: string]: unknown };
  return record.starts.every((key) => {
    const value = fill[key];
    return (
      value === undefined ||
      value === null ||
      value === '' ||
      (Array.isArray(value) && value.length === 0)
    );
  });
}

export const emptyThings = (page: Page): Finding[] =>
  page.things
    .filter((thing) => !thing.hidden && isEmpty(page, thing))
    .map((thing) => ({
      code: 'empty',
      id: thing.id,
      says: `Nothing stands in ${called(thing)} yet, so nobody will see it.`,
      stop: false,
    }));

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
