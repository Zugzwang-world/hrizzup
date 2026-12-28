import { isLinkShape, reservedSlugs } from '@hrizzup/core';

/** Whether a room can stand at `/mali/<word>`: the shape every page's second part has, and none of the site's own words. */
export const isRoomWord = (word: string): boolean =>
  isLinkShape(word) && !reservedSlugs.includes(word);

/** A room's name as the last part of its address: small letters, digits and hyphens, unlike those of the page's other rooms. */
export function roomWord(name: string, others: readonly string[] = []): string {
  const plain = name
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');
  const cut = (text: string, most: number) => text.slice(0, most).replace(/^-+|-+$/g, '');
  // An address begins with a letter: "2026" is `page-2026`.
  const start = cut(
    /^-*[a-z]/.test(plain) ? plain.replace(/^-+/, '') : `page-${plain.replace(/^-+/, '')}`,
    30,
  );
  const word = isRoomWord(start) ? start : `${cut(start, 25)}-page`;
  for (let n = 1; ; n += 1) {
    const one = n === 1 ? word : `${cut(word, 26)}-${n}`;
    if (!others.includes(one)) return one;
  }
}
