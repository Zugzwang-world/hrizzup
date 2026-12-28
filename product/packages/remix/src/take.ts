import { type ElementRecord, type Fields, isCore, isOwn } from '@hrizzup/page';
import { isPlainObject } from './apply.ts';
import { between } from './between.ts';
import { Desk, No, namer } from './desk.ts';
import { isSound } from './holds.ts';
import { within } from './laying.ts';
import { LAYER_NAMES, LAYERS, type Layer, lay } from './look.ts';
import { line } from './means.ts';
import { nameOfThing } from './names.ts';
import type { Json, Move, Page, Thing } from './page.ts';
import { recordAt, type Shelf } from './record.ts';

/**
 * One thing only from somebody else's page: its paper, its colours, how its titles are made, the way a photo is held. Their
 * words, their photos and their facts are never among it, and a page that isn't open to others gives nothing.
 */
export type Part = Move & {
  readonly part: string;
  /** Two to four words: “Its colours”. */
  readonly label: string;
};
export type TakeAs = {
  /** One of their things, for what belongs to it alone. Left out: what belongs to their whole page. */
  readonly thing?: string;
  /** One of my things that gets it. */
  readonly on?: string;
  /** Where their page stands and whose it is: it stays with a thing that is taken for ever. */
  readonly page?: string;
  readonly by?: string;
  readonly seed?: string;
};

export function parts(theirs: Page, mine: Page, shelf: Shelf, as: TakeAs = {}): readonly Part[] {
  if (!theirs.open) return [];
  const thing = theirs.things.find((one) => one.id === as.thing);
  const all = thing ? ofThing(theirs, thing, mine, shelf, as) : ofPage(theirs, mine);
  return all.filter((one) => one.ops.length > 0);
}

/** What would change nothing to be seen on this page: a handwriting where nothing is written by hand. */
function unseen(page: Page, part: Layer): boolean {
  const things = page.things.filter((one) => !one.hidden);
  const own = (what: string) => things.some((one) => one.is === `own/${what}`);
  if (part === 'letters') return !own('title') && !page.bands.some((one) => one.title);
  if (part === 'tie') return !['picture', 'pictures', 'cut', 'ink', 'words'].some(own);
  if (part !== 'hand') return false;
  const written = (one: Thing) => (one.look as { as?: Json } | null)?.as === 'hand';
  return things.every((one) => isOwn(one.is) && !written(one));
}

const ofPage = (theirs: Page, mine: Page): Part[] =>
  LAYER_NAMES.filter((part) => !unseen(mine, part)).map((part) => ({
    part,
    label: LAYERS[part],
    ...lay(mine, part, theirs.look),
  }));

function ofThing(theirs: Page, thing: Thing, mine: Page, shelf: Shelf, as: TakeAs): Part[] {
  const out: Part[] = [];
  const part = (name: string, label: string, says: string, change: (desk: Desk) => void) => {
    const desk = new Desk(mine, shelf, namer(as.seed));
    try {
      change(desk);
    } catch (error) {
      // a page that is full takes nothing more
      if (error instanceof No) return;
      throw error;
    }
    if (!isSound(mine, desk.page, shelf)) return;
    out.push({ part: name, label, says: line(says), ops: between(mine, desk.page) });
  };
  const called = nameOfThing(thing, shelf);
  const theirsIs = recordAt(shelf, thing.is, thing.ver);
  const on = mine.things.find((one) => one.id === as.on);
  if (on) {
    const at = `things/${on.id}`;
    const its = nameOfThing(on, shelf);
    const tie = thing.tie ?? theirs.look.tie;
    if (tie !== (on.tie ?? mine.look.tie)) {
      part('tie', LAYERS.tie, `Changed what holds ${its}`, (desk) => desk.set(`${at}/tie`, tie));
    }
    const { tone } = thing;
    if (tone) {
      part('tone', 'Its light and age', `Gave ${its} the light and age of another`, (desk) =>
        desk.set(`${at}/tone`, tone as Json),
      );
    }
    const power = thing.does?.power;
    if (power) {
      part('power', 'How it moves', `Made ${its} move like another`, (desk) =>
        desk.set(`${at}/does/power`, power),
      );
    }
    const look = itsLook(theirsIs, thing.look);
    if (on.is === thing.is && isPlainObject(look) && Object.keys(look).length > 0) {
      part('look', 'How it looks', `Gave ${its} another look`, (desk) =>
        desk.set(`${at}/look`, within(on.look, look)),
      );
    }
  }
  const band = theirs.bands.find((one) => one.id === thing.band);
  const under = mine.bands.find((one) => one.id === on?.band);
  if (band?.ground && !band.ground.file && band.ground.sort !== 'photo' && under) {
    const { ground } = band;
    part('ground', LAYERS.ground, 'Laid a ground of its own under it', (desk) =>
      desk.set(`bands/${under.id}/ground`, ground as Json),
    );
  }
  if (theirsIs && !isCore(thing.is)) {
    part('all', 'The whole of it', `Took ${called} from another page`, (desk) => {
      const near = desk.page.bands.at(-1);
      const into = desk.addBand({ room: under?.room ?? '' }, under?.id ?? near?.id);
      const one: Thing = {
        id: desk.name('t'),
        band: into,
        is: thing.is,
        ver: thing.ver,
        fill: {},
        look: itsLook(theirsIs, thing.look),
        ...(thing.tie ? { tie: thing.tie } : {}),
        ...(thing.tone ? { tone: thing.tone } : {}),
        from: {
          ...(as.page ? { page: as.page } : {}),
          remix: thing.id,
          ...(as.by ? { by: as.by } : {}),
        },
      };
      desk.do({ do: 'add', in: 'things', one: one as Thing & { [key: string]: Json } });
    });
  }
  return out;
}

const LOOKS = new Set(['colour', 'choice', 'number', 'boolean']);
/** Its settings, and nothing somebody wrote or uploaded there: their words and photos stay theirs. */
function itsLook(record: ElementRecord | undefined, look: Json): Json {
  const from = (fields: Fields, value: Json): Json =>
    isPlainObject(value)
      ? Object.fromEntries(
          Object.entries(value).flatMap(([name, one]): [string, Json][] => {
            const field = Object.hasOwn(fields, name) ? fields[name] : undefined;
            if (!field || one === undefined) return [];
            if (field.kind === 'group') return [[name, from(field.fields, one)]];
            return LOOKS.has(field.kind) ? [[name, one]] : [];
          }),
        )
      : {};
  return record ? from(record.look, look) : {};
}
