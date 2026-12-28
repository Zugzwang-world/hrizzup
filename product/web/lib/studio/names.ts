import { isUsernameShape, reservedNames } from '@hrizzup/core';
import { Refusal } from './refusal.ts';
import type { Me, PageRow, Store } from './store.ts';

/** A name as an address holds it: small letters, digits and single underscores. */
export const asAddress = (text: string): string =>
  text
    .normalize('NFKD')
    .replace(/\p{Mark}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 30)
    .replace(/_+$/, '');

const canBe = (name: string) => isUsernameShape(name) && !reservedNames.includes(name);

/** What is offered instead of a name that is taken: the same one, a little longer. */
const ENDINGS = ['_page', '_here', '_1', '_2', '_3', '_4', '_5', '_6', '_7', '_8', '_9'];

/** Whether somebody can publish at an address, and if not, the nearest three that are free. */
export async function isNameFree(
  store: Store,
  text: string,
  me: Me,
): Promise<{ name: string; free: boolean; others: string[] }> {
  const name = asAddress(text);
  const stem = (name.length < 3 ? `my_${name || 'page'}` : name).slice(0, 24).replace(/_+$/, '');
  const asked = [name, ...ENDINGS.map((ending) => stem + ending)].filter(canBe);
  const free = await store.live.free(asked);
  // Their own address is as good as a free one.
  if (free.includes(name) || (await store.live.mine(me)).some((one) => one.name === name)) {
    return { name, free: true, others: [] };
  }
  return { name, free: false, others: free.slice(0, 3) };
}

/**
 * The address to publish a page at. Said: that one, if it can be had. Not said: where the page stands now, or the person's own
 * address for a page of this kind, or its name.
 */
export async function nameToPublish(
  store: Store,
  me: Me,
  said: string | undefined,
  row: Pick<PageRow, 'live' | 'page'>,
): Promise<string> {
  const { kind, name: title } = row.page;
  const own = said === undefined || kind === 'person' ? await store.live.mine(me) : [];
  const mine = own.find((one) => one.kind === kind);
  const text = said ?? row.live?.name ?? mine?.name ?? title;
  // Where it stands already nobody asks whether the name is free: the database says whether they still run it.
  if (row.live && asAddress(text) === row.live.name) return row.live.name;
  // A person has one address, whatever they type: better said here, with the address, than refused by the database without.
  if (
    kind === 'person' &&
    mine &&
    row.live === null &&
    !own.some((one) => one.name === asAddress(text))
  ) {
    throw new Refusal('locked', `Your address is ${mine.name}. Publish your page there.`);
  }
  const { name, free, others } = await isNameFree(store, text, me);
  if (free) return name;
  const instead = others.length > 0 ? ` ${others.join(', ')} are free.` : '';
  throw new Refusal('full', `That name can't be used.${instead}`);
}
