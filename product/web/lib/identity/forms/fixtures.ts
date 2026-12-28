import { defaultSettings, findRecord, type Settings } from '@hrizzup/elements';
import { emptyPage, shown } from '@hrizzup/page';
import { shelf } from '@hrizzup/shelf/all';
import type { Public } from '@/lib/studio/public.ts';
import type { PublicElement } from '../answer.ts';
import type { FoundPage } from './elements.ts';

/**
 * Made-up pages for the forms' tests (docs/design/identity-machine.md, section 13): found answers as `identity.public_page` gives them, with
 * every name, address and word invented (addresses are under `example.com`). Plain data; nothing ships that imports it.
 */

export const ORIGIN = 'https://staging.hrizzup.com';
export const ACCOUNT_ID = '019a6b3c-0000-7000-8000-000000000001';

/** An element ID that is unique to its number. */
export const elementId = (n: number): string =>
  `019a6b3c-0000-7000-8000-${String(n).padStart(12, '0')}`;

/** A placed element: its record's defaults, with `slots` laid over them. */
export function placed(
  n: number,
  key: string,
  slots: { [name: string]: unknown } = {},
  version = 1,
): PublicElement {
  const record = findRecord(key, version);
  if (!record) throw new Error(`No element ${key}@${version}`);
  const base: Settings = defaultSettings(record);
  return {
    id: elementId(n),
    element: key,
    version,
    kind: 'for_visitors',
    settings: { tokens: {}, slots: { ...base.slots, ...slots } },
  };
}

/** The contact card, with two profile links, an address that is not a profile and a mail line. */
export const contact = (n: number): PublicElement =>
  placed(n, 'social/contact-bullet-row-envelope', {
    title: 'find me elsewhere',
    links: [
      { label: 'the shop', href: 'https://example.com/shop' },
      { label: 'sketchbook', href: 'https://example.com/sketchbook' },
      { label: 'not yet', href: '' },
    ],
    mail_lead: 'drop a line:',
    email: 'mailto:hi@example.com',
  });

export const moon = (n: number): PublicElement =>
  placed(n, 'widgets/moon-phase', { title: 'tonight’s moon' });

export const divider = (n: number): PublicElement => placed(n, 'decorations/divider-lace-ribbon');

type Over = {
  account?: Partial<FoundPage['account']>;
  link?: Partial<FoundPage['link']>;
  links?: FoundPage['links'];
  elements?: FoundPage['elements'];
  version?: Partial<FoundPage['version']>;
};

/** A found page's answer: a person's main view with one view listed, and what a test overrides. */
export function found(over: Over = {}): FoundPage {
  return {
    found: true,
    account: {
      id: ACCOUNT_ID,
      kind: 'person',
      username: 'pim',
      display_name: 'Pim Okonkwo-Reyes',
      listed: true,
      claimed: true,
      created_at: '2026-12-19T09:30:00.5Z',
      ...over.account,
    },
    page: { theme: null, layout: {} },
    link: { slug: null, title: null, listed: true, ...over.link },
    links: over.links ?? [{ slug: null, title: null }],
    elements: over.elements ?? [moon(1)],
    version: { number: 3, published_at: '2026-12-20T05:40:34.19063Z', ...over.version },
  };
}

/** A page made in the studio, with nothing on it but its name, as `pageByName` answers it. */
export function madeInStudio(name: string, account: string): Public & { account: string } {
  const page = shown(emptyPage('person', name), { show: [], hide: [], news: 'show' }, shelf);
  return { page, room: '', files: {}, base: `/${name.toLowerCase()}`, sort: 'main', account };
}
