import { addressesOf, bandsOf, nameOf, type Records, thingsOf, wordsOf } from '@hrizzup/page';
import type { Public } from '@/lib/studio/public.ts';
import { pageAddress, textAddress } from './addresses.ts';
import { SAME_AS_MAX } from './elements.ts';
import { fenced, inlineText } from './markdown.ts';
import { AS_DATA, KINDS } from './text.ts';

/**
 * A page made in the studio in its two other forms: Markdown for agents and other programs, and schema.org's labels. Both are made from
 * what the page's main link shows (`Public`), so neither says what the page itself doesn't. What its owner wrote stands in one line,
 * escaped, or inside a fence, as in the text of the first kind of page (`text.ts`).
 */

const inLine = (text: string) => inlineText(text.replace(/\s+/g, ' ').trim());

/** An address between `<` and `>`, in which none of its own can end it. */
const inAngles = (to: string) => `<${to.replace(/[\s<>`]/g, encodeURIComponent)}>`;

/** The text version of the front page, or of one room. */
export function sheetText(
  { page, room }: Pick<Public, 'page' | 'room'>,
  username: string,
  origin: string,
  shelf: Records,
): string {
  const here = page.rooms.find((one) => one.id === room);
  const kind = KINDS[page.kind];
  const blocks = [
    `# ${inLine(here ? `${page.name}: ${here.name}` : page.name)}`,
    `> ${kind?.page ?? 'A page'} on Hrizzup, ${AS_DATA}`,
    [
      `- Page: <${pageAddress(origin, username, here?.word ?? null)}>`,
      `- Username: ${username}`,
      `- Kind: ${page.kind}`,
    ].join('\n'),
  ];
  if (page.line.trim() !== '' && !here) blocks.push(fenced([page.line]));
  if (page.rooms.length > 0) {
    const line = (says: string, word: string | null, isHere: boolean) =>
      `- ${says}: <${textAddress(origin, username, word)}>${isHere ? ' (this page)' : ''}`;
    blocks.push(
      '## Pages',
      [
        line('The front page', null, !here),
        ...page.rooms.map((one) => line(inLine(one.name), one.word, one.id === room)),
      ].join('\n'),
    );
  }
  for (const band of bandsOf(page, room)) {
    if (band.title) blocks.push(`## ${inLine(band.title)}`);
    for (const thing of thingsOf(page, band.id)) {
      const words = [...wordsOf(page, thing, shelf), thing.back?.words ?? ''].filter(Boolean);
      const to = addressesOf(page, thing, shelf);
      if (words.length === 0 && to.length === 0) continue;
      blocks.push(`### ${inLine(nameOf(thing, shelf))}`);
      if (words.length > 0) blocks.push(fenced(words));
      if (to.length > 0)
        blocks.push(['Links:', ...to.map((one) => `- ${inAngles(one)}`)].join('\n'));
    }
  }
  return `${blocks.join('\n\n')}\n`;
}

/** A page's structured labels: whose it is, those of their facts that stand on it, and where else they are. */
export function sheetJsonLd({ page }: Pick<Public, 'page'>, username: string, origin: string) {
  const { place, phone, mail } = page.facts;
  const elsewhere = page.things
    .filter((one) => one.is === 'own/links')
    .flatMap((one) => addressesOf(page, one))
    .filter((to) => to.startsWith('https://'));
  const sameAs = [...new Set(elsewhere)].slice(0, SAME_AS_MAX);
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: pageAddress(origin, username, null),
    mainEntity: {
      '@type': page.kind === 'person' ? 'Person' : 'Organization',
      name: page.name,
      alternateName: username,
      url: pageAddress(origin, username, null),
      ...(page.line.trim() === '' ? {} : { description: page.line }),
      ...(place ? { address: place.words } : {}),
      ...(phone ? { telephone: phone } : {}),
      ...(mail ? { email: mail } : {}),
      ...(sameAs.length > 0 ? { sameAs } : {}),
    },
  };
}
