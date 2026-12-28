import { type Desk, MOST, No } from './desk.ts';
import { holds } from './holds.ts';
import { type Done, type MovesAs, mayRebuild, needed, recordFor, short, thingOf } from './means.ts';
import { nameOfThing, whatIs, whatThere } from './names.ts';
import type { Json, Thing } from './page.ts';
import { fieldAt, settle, sourcesOf } from './settle.ts';
import { newThing, noted, put, whereOf } from './things.ts';
import type { MoveOf } from './vocabulary.ts';
import { toPlace } from './where.ts';

export function piece(desk: Desk, one: MoveOf<'piece'>): Done {
  const found = whatIs(desk.page, desk.shelf, one.on, ['list', 'thing']);
  if (!found)
    throw new No(
      'gone',
      `I don’t find “${short(one.on)}”. There is: ${whatThere(desk.page, desk.shelf)}.`,
    );
  const thing =
    'thing' in found
      ? found.thing
      : desk.page.things.find(
          (t) =>
            'list' in found && JSON.stringify(t.fill ?? {}).includes(`"lists/${found.list.id}"`),
        );
  const has = thing ? holds(desk.page, desk.record(thing), thing.fill) : [];
  const lists =
    'list' in found
      ? [found.list]
      : desk.page.lists.filter((l) => has.some((bit) => bit.sort === 'list' && bit.value === l.id));
  const take = one.take?.trim().replace(/^files\//, '') ?? '';
  const place = (id: string) => {
    const where =
      whereOf(one.where) ?? (thing ? { by: 'below' as const, what: thing.id } : undefined);
    if (where) toPlace(desk, id, where);
    return id;
  };
  const own = (is: string, fill: Json, from?: Thing) => {
    const record = recordFor(desk, is);
    return place(newThing(desk, record, fill, {}, from?.from ? { from: from.from } : {}));
  };
  // one certain photo, by itself, by its entry or by the line under it: with that line, out of the album or the list it lies in
  const isPhoto = /^f_\w+$/.test(take);
  const photos = has.filter((bit) => bit.sort === 'picture');
  const entryOf = (path: string) => path.replace(/[^/]+$/, '');
  const like = take.toLowerCase();
  const nth = /^(?:the )?(?:photo|picture) (?:number )?(\d{1,2})$/.exec(like)?.[1];
  const line =
    photos.length > 1 && like.length > 1
      ? has.find(
          (bit) =>
            bit.sort === 'words' &&
            bit.path.includes('/') &&
            bit.value.toLowerCase().includes(like),
        )
      : undefined;
  const photo = take
    ? (photos.find((bit) => bit.value === take || entryOf(bit.path).endsWith(`/${take}/`)) ??
      (nth ? photos[Number(nth) - 1] : undefined) ??
      (line && photos.find((bit) => entryOf(bit.path) === entryOf(line.path))))
    : undefined;
  if (photo) {
    const entry = entryOf(photo.path);
    const beside = (name: string) =>
      has.find((bit) => entry !== '' && bit.path === entry + name && bit.sort === 'words')?.value;
    const [says, alt] = [beside('says'), beside('alt')];
    const fill = { picture: photo.value, ...(says ? { says } : {}), ...(alt ? { alt } : {}) };
    const id = own('own/picture', fill, thing);
    return { says: 'Gave the photo a place of its own', made: [id], on: id };
  }
  for (const l of lists) {
    if (!take || /^(picture|photo|words)$/.test(like)) continue;
    const item =
      l.items.find((i) => i.id === take || (isPhoto && i.picture === take)) ??
      l.items.find((i) => i.name.toLowerCase() === like) ??
      l.items.find((i) => i.name.toLowerCase().includes(like));
    if (!item) continue;
    const is = item.picture ? 'own/picture' : 'own/title';
    const record = recordFor(desk, is);
    const left: string[] = [];
    // each part of it stays joined to the list, as long as there is room for it
    const from = (field: string, into: string): Record<string, Json> => {
      const value = { $from: `lists/${l.id}/items/${item.id}/${field}` };
      const to = fieldAt(record.fill, into);
      const got = to && settle(to, value, into, sourcesOf(desk.page, record));
      if (got && 'ok' in got) return { [into]: got.ok };
      left.push(field);
      return {};
    };
    const under = item.note ? 'note' : item.price ? 'price' : undefined;
    const fill = item.picture
      ? { picture: item.picture, ...from('name', 'says') }
      : { ...from('name', 'text'), ...(under ? from(under, 'under') : {}) };
    const id = own(is, fill, thing);
    return {
      says: `Gave ${short(item.name)} a place of its own`,
      made: [id],
      on: id,
      ...noted(left.length ? `Its ${left.join(' and ')} is too long to stand there.` : undefined),
    };
  }
  if (lists.length && take && !/^(picture|photo|words)$/i.test(take)) {
    throw new No(
      'gone',
      `There is no “${short(take)}” in it. There is: ${lists
        .flatMap((l) => l.items.map((i) => i.name))
        .slice(0, 12)
        .join(', ')}.`,
    );
  }
  if (isPhoto || nth)
    throw new No('gone', 'That photo isn’t in it. Leave "take" out, or say "picture".');
  const picture =
    has.find((bit) => bit.sort === 'picture')?.value ??
    lists.flatMap((l) => l.items.flatMap((i) => i.picture ?? []))[0];
  const text = has.find(
    (bit) =>
      bit.sort === 'words' &&
      (!take ||
        /^words$/i.test(take) ||
        bit.path === take ||
        bit.value.toLowerCase().includes(take.toLowerCase())),
  );
  if (picture && (!take || /^(the )?(picture|photo)$/i.test(take))) {
    const id = own('own/picture', { picture }, thing);
    return { says: 'Gave the photo a place of its own', made: [id], on: id };
  }
  if (!text)
    throw new No(
      'shape',
      'There is nothing in it to take out. Say an entry’s name, "picture" or "words".',
    );
  const big = [...text.value].length <= 120;
  const id = own(big ? 'own/title' : 'own/words', { text: text.from ?? text.value }, thing);
  return { says: `Gave “${short(text.value)}” a place of its own`, made: [id], on: id };
}

export function draw(desk: Desk, one: MoveOf<'draw'>, as: MovesAs): Done {
  let tall = one.tall ?? 0;
  const lines = one.lines.map((said, n) => {
    const all = (said.path.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
    if (all.length < 4)
      throw new No('shape', `Line ${n + 1} needs at least two points: "x y x y".`);
    const points = all.slice(0, all.length - (all.length % 2)).map((v, i) => {
      const at = Math.round(Math.min(i % 2 ? 4000 : 1000, Math.max(0, v)));
      if (i % 2) tall = Math.max(tall, one.tall ? 0 : at + 20);
      return at;
    });
    let path = points.join(' ');
    if (path.length > 6000)
      path = path.slice(0, path.lastIndexOf(' ', path.lastIndexOf(' ', 6000) - 1));
    if (path.split(' ').length % 2) path = path.slice(0, path.lastIndexOf(' '));
    return { id: `k${n + 1}`, pen: said.pen ?? 'fine', colour: said.colour ?? 2, path };
  });
  const done = put(
    desk,
    {
      is: 'own/ink',
      where: one.where,
      fill: {
        lines,
        tall: Math.min(4000, Math.max(50, Math.ceil(tall))),
        ...(one.shows ? { alt: one.shows } : {}),
      },
    },
    { ...as, by: 'code' },
  );
  return { ...done, says: one.shows ? `Drew ${short(one.shows, 60)}` : 'Drew something' };
}

export function away(desk: Desk, one: MoveOf<'away'>, as: MovesAs): Done {
  const found = whatIs(desk.page, desk.shelf, one.on, ['thing', 'band', 'room', 'list']);
  if (!found)
    throw new No(
      'gone',
      `I don’t find “${short(one.on)}”. There is: ${whatThere(desk.page, desk.shelf)}.`,
    );
  const core = (things: readonly Thing[]) => {
    for (const thing of things) mayRebuild(desk.record(thing), as);
  };
  if ('thing' in found) {
    const { thing } = found;
    const called = nameOfThing(thing, desk.shelf);
    core([thing]);
    if (one.keep) {
      desk.set(`things/${thing.id}/hidden`, true);
      return { says: `Put ${called} aside`, on: thing.id };
    }
    desk.do({ do: 'drop', in: 'things', id: thing.id });
    desk.leave(thing.band);
    return { says: `Took ${called} away` };
  }
  if ('band' in found) {
    const { band: gone } = found;
    core(desk.within(gone.id));
    if (one.keep) {
      desk.set(`bands/${gone.id}/hidden`, true);
      return { says: 'Put a part of the page aside', on: gone.id };
    }
    const things = desk.within(gone.id);
    core(things);
    for (const thing of things) desk.do({ do: 'drop', in: 'things', id: thing.id });
    desk.do({ do: 'drop', in: 'bands', id: gone.id });
    return {
      says: gone.title ? `Took “${short(gone.title)}” away` : 'Took a part of the page away',
    };
  }
  if ('room' in found) {
    const bands = desk.bandsOf(found.room.id);
    const things = bands.flatMap((b) => desk.within(b.id));
    core(things);
    if (one.keep) {
      if (!bands.length)
        throw new No('shape', 'That page is empty: there is nothing to put aside.');
      for (const b of bands) desk.set(`bands/${b.id}/hidden`, true);
      return { says: `Put the page “${short(found.room.name)}” aside`, on: found.room.id };
    }
    for (const thing of things) desk.do({ do: 'drop', in: 'things', id: thing.id });
    for (const b of bands) desk.do({ do: 'drop', in: 'bands', id: b.id });
    desk.do({ do: 'drop', in: 'rooms', id: found.room.id });
    closed(desk, found.room.id);
    return { says: `Took the page “${short(found.room.name)}” away` };
  }
  if (one.keep) {
    throw new No(
      'shape',
      'A list isn’t seen by itself. Put aside what shows it, or mark an entry with "off".',
    );
  }
  const shown = desk.page.things.filter((t) =>
    JSON.stringify(t.fill ?? {}).includes(`"lists/${found.list.id}`),
  );
  if (shown.length) {
    throw new No(
      'shape',
      `“${found.list.name}” fills ${shown.map((t) => t.id).join(', ')}. Take those away first, or pour something else into them.`,
    );
  }
  desk.do({ do: 'drop', in: 'lists', id: found.list.id });
  return { says: `Took the list “${short(found.list.name)}” away` };
}

/** Nothing leads to a page that isn't there. */
function closed(desk: Desk, room: string): void {
  for (const thing of desk.page.things) {
    if (thing.does?.open !== room) continue;
    const { open: _, ...rest } = thing.does;
    if (Object.keys(rest).length) desk.set(`things/${thing.id}/does`, rest);
    else desk.cut(`things/${thing.id}/does`);
  }
}

export function room(desk: Desk, one: MoveOf<'room'>): Done {
  const found = one.on ? whatIs(desk.page, desk.shelf, one.on, ['room']) : undefined;
  const wordFor = (name: string): string => {
    const base =
      name
        .toLowerCase()
        .normalize('NFKD')
        .replace(/\p{M}/gu, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 30)
        .replace(/-$/, '') || 'more';
    // names of its own that a page's address already has
    const taken = new Set([
      'text',
      'met',
      ...desk.page.rooms
        .filter((r) => !(found && 'room' in found) || r.id !== found.room.id)
        .map((r) => r.word),
    ]);
    for (let n = 1; ; n++) {
      const word = n === 1 ? base : `${base.slice(0, 27)}-${n}`;
      if (!taken.has(word)) return word;
    }
  };
  const bring = (id: string) => {
    for (const said of one.with ?? [])
      toPlace(desk, thingOf(desk, said).id, { by: 'in', what: id });
  };
  if (one.on) {
    if (!found || !('room' in found)) {
      throw new No(
        'gone',
        `There is no page “${short(one.on)}”. ${desk.page.rooms.length ? `There is: ${desk.page.rooms.map((r) => `${r.id} (${r.name})`).join(', ')}.` : 'There is only the front page.'}`,
      );
    }
    if (one.name) {
      const name = needed(one.name, 60, 'name');
      desk.set(`rooms/${found.room.id}/name`, name);
    }
    const aside = desk.bandsOf(found.room.id).filter((b) => b.hidden);
    // said by its name alone: it comes back
    if (!one.name && !one.with?.length) {
      if (!aside.length)
        throw new No('shape', 'Say what changes: "name", or "with" for what moves there.');
      for (const b of aside) desk.cut(`bands/${b.id}/hidden`);
      return { says: `Brought the page “${short(found.room.name)}” back`, on: found.room.id };
    }
    bring(found.room.id);
    return {
      says: one.name
        ? `Called that page “${short(one.name)}”`
        : `Moved things to “${short(found.room.name)}”`,
      on: found.room.id,
    };
  }
  if (!one.name) throw new No('shape', 'A new page needs a name.');
  if (desk.page.rooms.length >= MOST.rooms)
    throw new No('full', `There can be ${MOST.rooms} further pages.`);
  const name = needed(one.name, 60, 'name');
  const id = desk.name('r');
  desk.do({ do: 'add', in: 'rooms', one: { id, word: wordFor(name), name } });
  bring(id);
  return {
    says: `Made a page called “${short(name)}”`,
    made: [id],
    on: id,
    ...(one.with?.length
      ? {}
      : { note: `It is empty. Put things there with "where": "in ${id}".` }),
  };
}
