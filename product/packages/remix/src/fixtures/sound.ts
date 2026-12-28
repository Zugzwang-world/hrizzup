import { at } from '../apply.ts';
import { colourIn, contrast } from '../colour.ts';
import { isGround } from '../look.ts';
import type { Box, Page } from '../page.ts';
import { recordAt, type Shelf } from '../record.ts';
import { settleAll, sourcesOf } from '../settle.ts';

/** What would make a page unfit to be shown: the shape of `fit`'s stops, for the tests of this package. */
export function unsound(page: Page, shelf: Shelf): string[] {
  const bad: string[] = [];
  const once = (name: string, all: readonly { id: string }[]) => {
    if (new Set(all.map((one) => one.id)).size !== all.length) bad.push(`${name}: an id twice`);
  };
  once('bands', page.bands);
  once('things', page.things);
  once('lists', page.lists);
  once('rooms', page.rooms);
  if (
    page.bands.length > 40 ||
    page.things.length > 120 ||
    page.lists.length > 12 ||
    page.rooms.length > 8
  )
    bad.push('too much');
  if (JSON.stringify(page).length > 256 * 1024) bad.push('too heavy');
  if (new Set(page.rooms.map((one) => one.word)).size !== page.rooms.length)
    bad.push('two rooms with one address');
  if (!page.name || page.name.length > 80 || page.line.length > 200) bad.push('name or line');
  for (const band of page.bands) {
    if (band.room !== '' && !page.rooms.some((one) => one.id === band.room))
      bad.push(`${band.id} stands in no room`);
    if (!['one', 'side', 'grid', 'strip', 'list', 'full', 'free'].includes(band.way))
      bad.push(`${band.id} way`);
    if (band.wide !== undefined && ![2, 3, 4].includes(band.wide)) bad.push(`${band.id} wide`);
    if (band.ground?.is && band.ground.sort !== 'plain' && !isGround(band.ground.is))
      bad.push(`${band.id} ground`);
    const within = page.things.filter((one) => one.band === band.id);
    if (!within.length && !band.title) bad.push(`${band.id} is empty`);
    const columns = band.way === 'side' || band.way === 'grid';
    if (!columns && band.wide !== undefined) bad.push(`${band.id} has columns as ${band.way}`);
    if (band.way !== 'free' && band.tall !== undefined)
      bad.push(`${band.id} is tall as ${band.way}`);
    if (!columns && within.some((one) => one.span !== undefined)) bad.push(`${band.id} spans`);
  }
  const box = (id: string, one: Box, wide: number) => {
    if (![one.x, one.y, one.w, one.h, one.r].every(Number.isFinite)) bad.push(`${id} box`);
    const turn = (Math.abs(one.r) * Math.PI) / 180;
    const out = (one.w * Math.cos(turn) + one.h * Math.sin(turn) - one.w) / 2;
    if (out * 2 + one.w <= wide && (one.x - out < -1 || one.x + one.w + out > wide + 1))
      bad.push(`${id} hangs over the edge`);
    if (one.w < 20 || one.h < 4 || one.w > wide + 1) bad.push(`${id} size ${one.w} x ${one.h}`);
  };
  for (const thing of page.things) {
    const band = page.bands.find((one) => one.id === thing.band);
    const record = recordAt(shelf, thing.is, thing.ver);
    if (!band) bad.push(`${thing.id} stands nowhere`);
    if (!record) {
      bad.push(`${thing.id} is nothing`);
      continue;
    }
    const whole = (thing.fill as { $from?: string }).$from;
    if (!whole) {
      const got = settleAll(record.fill, thing.fill, '', sourcesOf(page, record, true));
      if ('no' in got) bad.push(`${thing.id} fill: ${got.no}`);
    }
    const set = settleAll(record.look, thing.look);
    if ('no' in set) bad.push(`${thing.id} look: ${set.no}`);
    for (const [, path] of JSON.stringify(thing.fill).matchAll(/"\$from":"([^"]+)"/g)) {
      if (at(page, path as string) === undefined)
        bad.push(`${thing.id} is filled from ${path}, which isn’t there`);
    }
    if (band?.way === 'free' && !thing.at) bad.push(`${thing.id} has no place in a loose band`);
    if (band && band.way !== 'free' && thing.at)
      bad.push(`${thing.id} has a place in a ${band.way} band`);
    if (thing.at) box(thing.id, thing.at.phone, 390);
    if (thing.at?.wide) box(thing.id, thing.at.wide, 1280);
    if (thing.span !== undefined && ![1, 2, 3, 4].includes(thing.span))
      bad.push(`${thing.id} span`);
    const { open } = thing.does ?? {};
    if (open?.startsWith('r_') && !page.rooms.some((one) => one.id === open))
      bad.push(`${thing.id} leads nowhere`);
  }
  const [ground, paper, ink] = page.look.colours;
  if (page.look.colours.length !== 5 || !page.look.colours.every((one) => colourIn(one) === one))
    bad.push('colours');
  if (contrast(ink, ground) < 4.5 || contrast(ink, paper) < 4.5) bad.push('words can’t be read');
  for (const n of Object.values(page.look.dials)) if (!(n >= 0 && n <= 100)) bad.push('dials');
  for (const list of page.lists) {
    once(list.id, list.items);
    if (list.items.length > 60 || list.items.some((one) => !one.name))
      bad.push(`${list.id} entries`);
  }
  return bad;
}
