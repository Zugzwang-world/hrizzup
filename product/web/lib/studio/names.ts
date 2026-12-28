import { isUsernameShape, reservedNames } from '@hrizzup/core';
import { Refusal } from './refusal.ts';
import type { Store } from './store.ts';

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

/** Whether an address is free for this account, and if not, the nearest three that are. */
export async function isNameFree(
  store: Store,
  text: string,
  account: string | null,
): Promise<{ name: string; free: boolean; others: string[] }> {
  const name = asAddress(text);
  const free = (one: string) =>
    canBe(one) ? store.live.isFree(one, account) : Promise.resolve(false);
  if (await free(name)) return { name, free: true, others: [] };
  const stem = (name.length < 3 ? `my_${name || 'page'}` : name).slice(0, 24).replace(/_+$/, '');
  const others: string[] = [];
  for (const ending of ['_page', '_here', '_1', '_2', '_3', '_4', '_5', '_6', '_7', '_8', '_9']) {
    if (others.length === 3) break;
    if (await free(stem + ending)) others.push(stem + ending);
  }
  return { name, free: false, others };
}

/** The address to publish at, or why it can't be. */
export async function nameToPublish(store: Store, text: string, account: string): Promise<string> {
  const { name, free, others } = await isNameFree(store, text, account);
  if (free) return name;
  const instead = others.length > 0 ? ` ${others.join(', ')} are free.` : '';
  throw new Refusal('full', `That name can't be used.${instead}`);
}
