import type { ElementRecord } from '@hrizzup/page';
import { type Desk, MOST, No } from './desk.ts';
import { allFrom } from './fill.ts';
import { type Done, listOf, type MovesAs, needed, orSay, short, theirs, told } from './means.ts';
import type { Item, Json, List } from './page.ts';
import { settleAll } from './settle.ts';
import { put } from './things.ts';
import type { MoveOf } from './vocabulary.ts';

type Entry = NonNullable<MoveOf<'list'>['add']>[number];
const ENTRY: Record<keyof Omit<Item, 'id' | 'sound'>, ElementRecord['fill'][string]> = {
  name: { kind: 'text', max: 120 },
  note: { kind: 'text', max: 300 },
  price: { kind: 'text', max: 24 },
  when: { kind: 'text', max: 60 },
  count: { kind: 'number', min: 0, max: 9999 },
  picture: { kind: 'file', of: 'picture' },
  link: { kind: 'link' },
  off: { kind: 'boolean' },
};
export function entry(raw: Entry, as: MovesAs): Partial<Item> {
  if (typeof raw === 'string') {
    // "Rye, 90 baht" is one entry with its price; "The small hall, 12 March" is one with its name
    const at = Math.max(...[',', ':', ' –', ' —', ' -', '..'].map((mark) => raw.lastIndexOf(mark)));
    const price =
      at > 0
        ? raw
            .slice(at)
            .replace(/^[\s,:.–—-]+/, '')
            .trim()
        : '';
    const name = raw.slice(0, Math.max(0, at)).replace(/[\s.]+$/, '');
    return entry(name && PRICE.test(price) ? { name, price } : { name: raw }, as);
  }
  const { off, ...rest } = raw;
  const settled = orSay(
    settleAll(ENTRY, { ...rest, ...(off === undefined ? {} : { off }) }),
  ) as Partial<Item>;
  if (settled.picture) theirs(settled.picture, as);
  return settled;
}
const MONEY =
  '(?:[$€£¥₹฿₫₱]|usd|eur|gbp|thb|inr|jpy|chf|aud|cad|sgd|nzd|sek|nok|dkk|pln|czk|baht|euros?|dollars?|pounds?|francs?|rupees?|rs|yen|kr|cents?)';
const PRICE = new RegExp(`^(?:${MONEY}\\.?\\s?\\d[\\d.,]*|\\d[\\d.,]*\\s?${MONEY}\\.?)$`, 'i');

const entryOf = (list: List, said: string): Item => {
  const like = said.trim().toLowerCase();
  const near = like
    ? list.items.filter(
        (one) => one.name.toLowerCase().includes(like) || like.includes(one.name.toLowerCase()),
      )
    : [];
  const found =
    list.items.find((one) => one.id === said) ??
    list.items.find((one) => one.name.toLowerCase() === like) ??
    near[0];
  if (near.length > 1 && found === near[0] && found?.name.toLowerCase() !== like) {
    throw new No(
      'shape',
      `“${short(said)}” could be ${near.map((one) => `${one.id} (${one.name})`).join(' or ')}. Say which.`,
    );
  }
  if (!found) {
    throw new No(
      'gone',
      `“${list.name}” has no “${short(said)}”. It has: ${list.items
        .slice(0, 12)
        .map((one) => one.name)
        .join(', ')}.`,
    );
  }
  return found;
};

/** An entry that stands somewhere by itself can't go from its list while it does. */
function stays(desk: Desk, list: List, item: Item, field = ''): void {
  const path = `lists/${list.id}/items/${item.id}/${field}`;
  const shown = desk.page.things.filter((one) =>
    allFrom(one.fill).some((from) => from.startsWith(path)),
  );
  if (!shown.length) return;
  throw new No(
    'shape',
    `${shown.map((one) => one.id).join(', ')} shows ${field ? `the ${field} of ` : ''}“${short(item.name)}” by itself. Take that away first.`,
  );
}

export function list(desk: Desk, one: MoveOf<'list'>, as: MovesAs): Done {
  const fresh =
    one.add?.length ||
    one.change?.some(({ off, on, picture, ...rest }) =>
      Object.values(rest).some((v) => v !== undefined),
    );
  if (fresh && !told(one.said, as)) {
    throw new No(
      'shape',
      'What stands in a list is theirs. Add "said" with the words they told you, or ask them.',
    );
  }
  if (!one.on) {
    if (!one.add?.length)
      throw new No('shape', 'A new list needs "add": what stands in it. Ask them.');
    if (desk.page.lists.length >= MOST.lists)
      throw new No('full', `A page holds ${MOST.lists} lists.`);
    const id = desk.name('l');
    const items = one.add.map((raw) => ({ ...entry(raw, as), id: desk.name('i') }) as Item);
    if (items.some((item) => !item.name)) throw new No('shape', 'Each entry needs a name.');
    const name = needed(one.name ?? 'List', 80, 'name');
    desk.do({ do: 'add', in: 'lists', one: { id, name, items } as never });
    const done = one.where
      ? put(desk, { is: 'own/list', from: id, where: one.where }, as)
      : undefined;
    return {
      says: `Wrote the list “${short(name)}”`,
      made: [id, ...(done?.made ?? [])],
      on: done?.on ?? id,
      ...(done
        ? {}
        : { note: `It isn’t shown yet. Pour ${id} into something, or put one of the own lists.` }),
    };
  }
  const now = listOf(desk, one.on);
  const path = `lists/${now.id}`;
  const did: string[] = [];
  if (one.name) {
    desk.set(`${path}/name`, needed(one.name, 80, 'name'));
    did.push(`Called the list “${short(one.name)}”`);
  }
  for (const { on, ...rest } of one.change ?? []) {
    const item = entryOf(desk.page.lists.find((l) => l.id === now.id) as List, on);
    for (const [name, value] of Object.entries(entry(rest, as))) {
      if (name === 'name' && value === '') continue;
      if (value === '') stays(desk, now, item, name);
      if (value === '' || value === false) desk.cut(`${path}/items/${item.id}/${name}`);
      else desk.set(`${path}/items/${item.id}/${name}`, value as Json);
    }
    did.push(
      rest.off === true
        ? `Marked ${short(item.name, 24)} as not now`
        : `Changed ${short(item.name, 24)}`,
    );
  }
  for (const said of one.drop ?? []) {
    const item = entryOf(desk.page.lists.find((l) => l.id === now.id) as List, said);
    stays(desk, now, item);
    desk.do({ do: 'drop', in: `${path}/items`, id: item.id });
    did.push(`Took ${short(item.name, 24)} off “${short(now.name, 24)}”`);
  }
  for (const raw of one.add ?? []) {
    const { items } = desk.page.lists.find((l) => l.id === now.id) as List;
    if (items.length >= MOST.items)
      throw new No('full', `A list holds ${MOST.items} entries, and this one is full.`);
    const item = { ...entry(raw, as), id: desk.name('i') } as Item;
    if (!item.name) throw new No('shape', 'Each new entry needs a name.');
    desk.do({ do: 'add', in: `${path}/items`, one: item as never });
    did.push(`Added ${short(item.name, 24)} to “${short(now.name, 24)}”`);
  }
  if (one.order?.length) {
    let after: string | null = null;
    for (const said of one.order) {
      const item = entryOf(desk.page.lists.find((l) => l.id === now.id) as List, said);
      if (item.id === after) continue;
      desk.do({ do: 'move', in: `${path}/items`, id: item.id, after });
      after = item.id;
    }
    did.push(`Put “${short(now.name, 24)}” in another order`);
  }
  if (!did.length)
    throw new No('shape', 'Say what changes: "add", "change", "drop", "order" or "name".');
  return {
    says: did.length === 1 ? (did[0] as string) : `${did[0]}, and ${did.length - 1} more`,
    on: now.id,
  };
}
