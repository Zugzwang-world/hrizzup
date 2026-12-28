import { SET_NAMES, WAY_NAMES } from '@hrizzup/letters';
import type { ElementRecord } from '@hrizzup/page';
import { isPlainObject } from './apply.ts';
import { colourIn } from './colour.ts';
import { type Desk, No } from './desk.ts';
import { DIALS, dialSays } from './dials.ts';
import { MIDDLE, turnedBy } from './dress.ts';
import { withValue } from './fill.ts';
import { GROUNDS, HANDS, isGround, isHand, ownInk, TEXT_FACES, TIES } from './look.ts';
import { bandOf, type Done, type MovesAs, orSay, short, theirs, thingOf } from './means.ts';
import { nameOfThing, whatIs } from './names.ts';
import type { Band, Ground, Json, Look, Thing } from './page.ts';
import { roles } from './paint.ts';
import { clean, linkIn, settle, settleAll } from './settle.ts';
import { noted, whereOf } from './things.ts';
import type { MoveOf } from './vocabulary.ts';
import { loosen, toPlace } from './where.ts';

function groundOf(said: NonNullable<MoveOf<'look'>['ground']>, as: MovesAs): Ground {
  const one = typeof said === 'string' ? { is: said } : said;
  const file = one.file ?? (one.is && /^(files\/)?f_/i.test(one.is) ? one.is : undefined);
  if (file) return { sort: 'photo', file: theirs(file, as) };
  const name = (one.is ?? '').trim().toLowerCase();
  if (isGround(name)) {
    const scale =
      'scale' in one && typeof one.scale === 'number'
        ? Math.min(3, Math.max(0.4, one.scale))
        : undefined;
    return { sort: GROUNDS[name].sort, is: name, ...(scale ? { scale } : {}) };
  }
  const sort = 'sort' in one ? one.sort : undefined;
  if (name === 'sky' || sort === 'sky') return { sort: 'sky' };
  const plain = ['ground', 'paper', 'ink', 'accent', 'second'];
  if (
    name === 'plain' ||
    name === 'none' ||
    name === 'colour' ||
    plain.includes(name) ||
    (!name && sort === 'plain')
  ) {
    return plain.includes(name) && name !== 'ground'
      ? { sort: 'plain', is: name }
      : { sort: 'plain' };
  }
  if (!name && !sort)
    throw new No('shape', 'Say which ground: {"ground":"linen"}, or one of their photos.');
  const first = Object.entries(GROUNDS).find(([, one]) => one.sort === (sort ?? name));
  if (first) return { sort: first[1].sort, is: first[0] };
  throw new No(
    'shape',
    `I don’t know the ground “${short(name || String(sort))}”. There is: plain, ${Object.keys(GROUNDS).join(', ')}, or one of their photos.`,
  );
}

const WAY_SAYS: Record<Band['way'], string> = {
  one: 'one under another',
  side: 'side by side',
  grid: 'as a grid',
  strip: 'in rows',
  list: 'as a plain list',
  full: 'as large as the screen',
  free: 'loose',
};

export function band(desk: Desk, one: MoveOf<'band'>, as: MovesAs): Done {
  let id: string;
  const did: string[] = [];
  const made: string[] = [];
  if (one.on) id = bandOf(desk, one.on).id;
  else {
    if (!one.with?.length && !clean(one.title ?? '')) {
      throw new No(
        'shape',
        'A new band needs something in it: "with" and what should stand there, or a "title". To change one, say which with "on".',
      );
    }
    const things = (one.with ?? []).map((said) => thingOf(desk, said));
    const near = things[0] ? desk.band(things[0].band) : desk.bandsOf('').at(-1);
    id = desk.addBand(
      {
        room: near?.room ?? '',
        ...(one.with && one.with.length > 1 ? { way: 'side', wide: 2 } : {}),
      },
      near?.id,
    );
    made.push(id);
    did.push('Made a new part');
  }
  const path = `bands/${id}`;
  if (one.with?.length) {
    const ids = one.with.map((said) => thingOf(desk, said).id);
    for (const thing of ids) {
      toPlace(desk, thing, { by: 'in', what: id });
    }
    if (one.on) did.push('Brought things together');
  }
  if (one.way && one.way !== desk.band(id).way) {
    const was = desk.band(id).way;
    desk.set(`${path}/way`, one.way);
    if (one.way === 'free' || was === 'free') loosen(desk, id, one.way === 'free');
    if (was === 'free' && one.way !== 'free' && desk.band(id).tall) desk.cut(`${path}/tall`);
    const columns = one.way === 'side' || one.way === 'grid';
    if (columns && !desk.band(id).wide && !one.wide)
      desk.set(`${path}/wide`, one.way === 'grid' ? 3 : 2);
    if (!columns && desk.band(id).wide) desk.cut(`${path}/wide`);
    if (!columns)
      for (const thing of desk.within(id)) if (thing.span) desk.cut(`things/${thing.id}/span`);
    did.push(`Laid it ${WAY_SAYS[one.way]}`);
  }
  if (one.wide && one.way && one.way !== 'side' && one.way !== 'grid') {
    throw new No('shape', '"wide" is how many columns: it goes with the way "side" or "grid".');
  }
  if (one.wide) {
    const { way } = desk.band(id);
    if (way !== 'side' && way !== 'grid') desk.set(`${path}/way`, 'grid');
    if (way === 'free') loosen(desk, id, false);
    desk.set(`${path}/wide`, one.wide as 2);
    did.push(`Made it ${one.wide} columns wide`);
  }
  if (one.air) {
    desk.set(`${path}/air`, one.air);
    did.push(
      one.air === 'far'
        ? 'Gave it more room'
        : one.air === 'close'
          ? 'Moved things closer'
          : 'Set the room around it',
    );
  }
  if (one.edge) {
    desk.set(`${path}/edge`, one.edge);
    did.push(one.edge === 'window' ? 'Took it out to the edge' : 'Took it in from the edge');
  }
  if (one.ground === 'none') {
    if (desk.band(id).ground) desk.cut(`${path}/ground`);
    did.push('Let the page’s ground come through');
  } else if (one.ground !== undefined) {
    desk.set(`${path}/ground`, groundOf(one.ground, as) as unknown as Json);
    did.push(
      desk.band(id).ground?.file ? 'Put a photo behind it' : 'Laid a ground of its own under it',
    );
  }
  if (one.title !== undefined) {
    const title = orSay(settle({ kind: 'text', max: 120 }, one.title, 'title'));
    if (title === '') desk.cut(`${path}/title`);
    else desk.set(`${path}/title`, title);
    did.push(title ? `Wrote “${short(String(title))}” above it` : 'Took the words above it away');
  }
  if (one.where) did.push(`Moved it ${placeBand(desk, id, one.where)}`);
  if (!did.length && !one.way)
    throw new No(
      'shape',
      'Say what changes: "way", "wide", "air", "edge", "ground", "title", "where" or "with".',
    );
  const more = did.length > 1 ? `, and ${did.length - 1} more` : '';
  return {
    says: `${did[0] ?? `Laid it ${WAY_SAYS[desk.band(id).way]}`}${more}`,
    made,
    on: id,
  };
}

function placeBand(desk: Desk, id: string, said: string): string {
  let where = whereOf(said);
  // "at the top of our story"
  const into = where?.what
    ? whatIs(desk.page, desk.shelf, where.what, ['room', 'band', 'thing'])
    : undefined;
  const there = into && 'room' in into ? into.room : undefined;
  // "at the top of the menu" is above it, for something that is a part itself
  if (where && into && !there && (where.by === 'first' || where.by === 'last'))
    where = { ...where, by: where.by === 'first' ? 'above' : 'below' };
  if (there && where?.by !== 'above' && where?.by !== 'below')
    desk.set(`bands/${id}/room`, there.id);
  if (desk.band(id).hidden) desk.cut(`bands/${id}/hidden`);
  const all = desk.bandsOf(desk.band(id).room).filter((one) => one.id !== id);
  const called = there ? ` of “${short(there.name)}”` : '';
  const before = (other: Band): string | null => {
    const n = desk.page.bands.findIndex((one) => one.id === other.id);
    const prev = desk.page.bands
      .slice(0, n)
      .filter((one) => one.id !== id)
      .at(-1);
    return prev?.id ?? null;
  };
  const move = (after: string | null) => {
    if (after !== id) desk.do({ do: 'move', in: 'bands', id, after });
  };
  if (where?.by === 'first' || where?.by === 'last') {
    const [first, last] = [all[0], all.at(-1)];
    if (where.by === 'first' && first) move(before(first));
    if (where.by === 'last' && last) move(last.id);
    return `${where.by === 'first' ? 'to the top' : 'to the end'}${called}`;
  }
  if ((where?.by === 'above' || where?.by === 'below') && where.what) {
    const other = bandOf(desk, where.what);
    if (other.id === id) return 'nowhere: it is the same part';
    if (other.room !== desk.band(id).room) desk.set(`bands/${id}/room`, other.room);
    move(where.by === 'above' ? before(other) : other.id);
    return `${where.by} ${other.title ? `“${short(other.title)}”` : 'another part'}`;
  }
  if (where?.by === 'in' && there) {
    const last = all.at(-1);
    if (last) move(last.id);
    return `to “${short(there.name)}”`;
  }
  throw new No('shape', 'A band goes "first", "last", "above b_…", "below b_…" or "in r_…".');
}

export function place(desk: Desk, one: MoveOf<'place'>): Done {
  const where = whereOf(one.where);
  const found = whatIs(desk.page, desk.shelf, one.on, ['thing', 'band', 'list']);
  if (found && 'band' in found && where) {
    return {
      says: `Moved ${found.band.title ? `“${short(found.band.title)}”` : 'a part'} ${placeBand(desk, found.band.id, one.where)}`,
      on: found.band.id,
    };
  }
  const thing = thingOf(desk, one.on);
  const called = nameOfThing(thing, desk.shelf);
  const says = where ? toPlace(desk, thing.id, where) : '';
  const verb = where?.by || where?.side ? 'Moved' : 'Made';
  return { says: `${verb} ${called} ${says}`, on: thing.id };
}

export function light(desk: Desk, one: MoveOf<'light'>): Done {
  const thing =
    one.on && !/^(the )?(page|whole page|site)$/i.test(one.on.trim())
      ? thingOf(desk, one.on)
      : undefined;
  const did: string[] = [];
  if (one.to && !thing) {
    const { look } = desk.page;
    // said beside something else, the light it has already is only said again
    const isMeant = one.to !== look.light || DIALS.every((dial) => one[dial] === undefined);
    desk.set('look/light', one.to);
    if (one.night === undefined && isMeant) desk.set('look/dials/night', turnedBy(look, one.to));
    did.push(
      {
        day: 'Made it day',
        dusk: 'Made it dusk',
        night: 'Made it night',
        hour: 'Let it follow the clock',
      }[one.to],
    );
  }
  for (const dial of DIALS) {
    const to = one[dial];
    if (to === undefined) continue;
    const was = thing ? (thing.tone?.[dial] ?? MIDDLE) : desk.page.look.dials[dial];
    const n = Math.round(to);
    if (thing) desk.set(`things/${thing.id}/tone/${dial}`, n);
    else desk.set(`look/dials/${dial}`, n);
    did.push(
      `Made ${thing ? nameOfThing(thing, desk.shelf) : 'the page'} ${dialSays(dial, was, n)}`,
    );
  }
  if (one.to && thing)
    throw new No(
      'shape',
      'The light is the whole page’s. For one thing use "night" from 0 to 100.',
    );
  if (!did.length)
    throw new No(
      'shape',
      'Say "to" (day, dusk, night, hour) or one of night, messy, loud, worn from 0 to 100.',
    );
  return {
    says: did.length > 1 ? `${did[0]}, and more` : (did[0] as string),
    ...(thing ? { on: thing.id } : {}),
  };
}

/** What it had, with what is new: inside a group only what was named changes. */
export const within = (had: Json, got: Json): Json =>
  isPlainObject(had) && isPlainObject(got)
    ? {
        ...had,
        ...Object.fromEntries(
          Object.entries(got).map(([name, one]) => [name, within(had[name] ?? null, one)]),
        ),
      }
    : got;

export function settings(desk: Desk, thing: Thing, set: Record<string, unknown>): Done {
  const record = desk.record(thing);
  const got = orSay(settleAll(record.look, set)) as Record<string, Json>;
  desk.set(`things/${thing.id}/look`, within(thing.look, got));
  return { says: `Changed the look of ${nameOfThing(thing, desk.shelf)}`, on: thing.id };
}

const oneOf = <T extends string>(said: string, names: readonly T[], what: string): T => {
  const like = said.trim().toLowerCase();
  const found = names.find((name) => name === like);
  if (!found)
    throw new No('shape', `There is no ${what} “${short(said)}”. There is: ${names.join(', ')}.`);
  return found;
};

export function look(desk: Desk, one: MoveOf<'look'>, as: MovesAs): Done {
  const thing =
    one.on && !/^(the )?(page|whole page|site|website)$/i.test(one.on.trim())
      ? thingOf(desk, one.on)
      : undefined;
  const did: string[] = [];
  if (thing) {
    const path = `things/${thing.id}`;
    const called = nameOfThing(thing, desk.shelf);
    if (one.set) did.push(settings(desk, thing, one.set).says);
    if (one.colours) did.push(dye(desk, thing, one.colours));
    if (one.tie) {
      desk.set(`${path}/tie`, oneOf(one.tie, Object.keys(TIES) as Look['tie'][], 'tie'));
      did.push(`Changed what holds ${called}`);
    }
    if (one.opens) {
      desk.set(`${path}/does`, { ...thing.does, open: opens(desk, one.opens) });
      did.push(`A tap on ${called} leads somewhere now`);
    }
    let note: string | undefined;
    if (one.ground !== undefined || one.letters || one.text || one.hand || one.cut) {
      note = 'Its ground, letters, type and handwriting stayed: those belong to the whole page.';
      if (!did.length) {
        throw new No(
          'shape',
          `Ground, letters, type and handwriting belong to the whole page. Leave "on" out, or use "set" with: ${Object.keys(desk.record(thing).look).join(', ') || 'nothing'}.`,
        );
      }
    }
    if (!did.length) throw new No('shape', 'For one thing say "set", "colours", "tie" or "opens".');
    return { says: did[0] as string, on: thing.id, ...noted(note) };
  }
  const { look: now } = desk.page;
  if (one.colours) {
    const good = one.colours.flatMap((c) => colourIn(c) ?? []);
    if (!good.length) throw new No('shape', 'Colours look like "#c8402a".');
    desk.set('look/colours', [...roles(good)]);
    desk.do(...ownInk(now));
    did.push('Painted the page in new colours');
  }
  if (one.ground !== undefined) {
    desk.set('look/ground', groundOf(one.ground, as) as unknown as Json);
    did.push(
      desk.page.look.ground.file
        ? 'Put a photo behind the page'
        : 'Laid another ground under the page',
    );
  }
  if (one.letters || one.cut) {
    if (one.letters)
      desk.set('look/letters/way', oneOf(one.letters, WAY_NAMES, 'way of making letters'));
    if (one.cut) desk.set('look/letters/set', oneOf(one.cut, SET_NAMES, 'lettering'));
    did.push('Changed how titles are made');
  }
  if (one.text) {
    desk.set('look/text', oneOf(one.text, Object.keys(TEXT_FACES) as Look['text'][], 'type'));
    did.push('Changed the type');
  }
  if (one.hand) {
    if (!isHand(one.hand.trim().toLowerCase())) oneOf(one.hand, Object.keys(HANDS), 'handwriting');
    desk.set('look/hand', one.hand.trim().toLowerCase());
    did.push('Changed the handwriting');
  }
  if (one.tie) {
    desk.set('look/tie', oneOf(one.tie, Object.keys(TIES) as Look['tie'][], 'tie'));
    did.push('Changed what holds things');
  }
  if (one.set) throw new No('shape', '"set" belongs to one thing: say which with "on".');
  if (!did.length)
    throw new No('shape', 'Say what changes: colours, ground, letters, cut, text, hand or tie.');
  return { says: did.length > 1 ? 'Gave the page another look' : (did[0] as string) };
}

/** Gives a thing's own colours new ones, in the order it has them. */
/** Every colour of an element that can be changed, as deep as it stands. */
function colourFields(
  fields: ElementRecord['look'],
  before = '',
): { path: string; role: number }[] {
  return Object.entries(fields).flatMap(([name, field], n) => {
    if (field.kind === 'group') return colourFields(field.fields, `${before}${name}/`);
    if (field.kind !== 'colour') return [];
    return [{ path: before + name, role: roleOf(field.as ?? name, n) }];
  });
}
/** Which of five colours it is: what something is written on, what it is written with, or what stands out. */
const roleOf = (name: string, n: number): number =>
  /ground/.test(name)
    ? 0
    : /paper|sheet|card|copy|wall/.test(name)
      ? 1
      : /ink|print|pen|words|paint|chalk/.test(name)
        ? 2
        : 3 + (n % 2);

function dye(desk: Desk, thing: Thing, colours: readonly string[]): string {
  const record = desk.record(thing);
  const fields = colourFields(record.look);
  const good = colours.flatMap((c) => colourIn(c) ?? []);
  if (!fields.length)
    throw new No(
      'shape',
      `“${record.name}” takes the page’s colours. Change those: leave "on" out.`,
    );
  if (!good.length) throw new No('shape', 'Colours look like "#c8402a".');
  // one colour said for one place is that colour; several are shared out by what each is for
  const five = good.length > 1 ? roles(good) : undefined;
  let { look } = thing;
  for (const { path, role } of five ? fields : fields.slice(0, 1))
    look = withValue(record.look, look, path, five?.[role] ?? (good[0] as string));
  desk.set(`things/${thing.id}/look`, look);
  return `Gave ${nameOfThing(thing, desk.shelf)} other colours`;
}

function opens(desk: Desk, said: string): string {
  const like = said.trim();
  if (/^(talk|back)$/i.test(like)) return like.toLowerCase();
  const room = desk.page.rooms.find((one) =>
    [one.id, one.word, one.name.toLowerCase()].includes(like.toLowerCase()),
  );
  if (room) return room.id;
  const link = linkIn(like);
  if (!link) {
    const found = whatIs(desk.page, desk.shelf, like, ['room']);
    if (found && 'room' in found) return found.room.id;
  }
  if (!link?.startsWith('https:'))
    throw new No(
      'shape',
      'It leads to a further page (r_…), an address with https://, "talk" or "back". For a mail address or a phone number put a link on the page.',
    );
  return link;
}
