import type { LinkScheme } from './types.ts';

/**
 * Link addresses, as data-model.md section 4.9 made them exact (design, section 8.5). A stored address is
 * already canonical, so what is checked is exactly what is drawn.
 */

export type LinkField = {
  readonly kind?: 'link' | 'profile_link';
  readonly schemes?: readonly LinkScheme[];
  readonly max?: number;
};

export const LINK_MAX = 2048;
const ALL_SCHEMES: readonly LinkScheme[] = ['https', 'http', 'mailto', 'tel'];
/** The last label of a name that a visitor's own machine or network answers (RFC 6761 and others). */
const PRIVATE_LAST_LABELS = new Set(['localhost', 'local', 'internal', 'arpa']);

/** The schemes a field allows: a profile link is only ever `https` or `http`. */
export function schemesOf(field: LinkField): readonly LinkScheme[] {
  if (field.kind === 'profile_link') return ['https', 'http'];
  return field.schemes ?? ALL_SCHEMES;
}

/**
 * The host rule: a public domain name. Two or more labels separated by single dots, no dot at the end, each
 * label 1 to 63 characters of `a-z`, `0-9` and `-` (never starting or ending with `-`; punycode fits), the
 * last label 2 to 63 letters or a punycode label and not one a visitor's own network answers, the whole name at
 * most 253 characters. That refuses every IPv4 form, IPv6, `localhost` and anything under it, single-label
 * names and the trailing-dot form.
 */
export function hostOk(host: string): boolean {
  if (host.length > 253) return false;
  const labels = host.split('.');
  if (labels.length < 2) return false;
  if (!labels.every((label) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))) return false;
  const last = labels[labels.length - 1] as string;
  if (!/^(?:[a-z]{2,63}|xn--[a-z0-9-]{1,59})$/.test(last)) return false;
  return !PRIVATE_LAST_LABELS.has(last);
}

const MAILTO =
  /^mailto:(?=[^@]{1,64}@)[A-Za-z0-9!$&'*+/=^_`{|}~-]+(?:\.[A-Za-z0-9!$&'*+/=^_`{|}~-]+)*@([^@]+)$/;
const TEL = /^tel:\+?[0-9][0-9.-]{1,30}[0-9]$/;

/** Which scheme an address is written with, by its start (`null` for anything else). */
function schemeOf(value: string): LinkScheme | null {
  if (value.startsWith('https://')) return 'https';
  if (value.startsWith('http://')) return 'http';
  if (value.startsWith('mailto:')) return 'mailto';
  if (value.startsWith('tel:')) return 'tel';
  return null;
}

/**
 * True when the address passes: one of the field's schemes (`https` and `http` addresses are canonical,
 * without a name or password, on a public host; `mailto:` is one address and nothing after it; `tel:` is a
 * number), and at most the field's `max` characters. `''` isn't an address: a field holds it for "not set".
 */
export function linkOk(value: string, field: LinkField = {}): boolean {
  if (typeof value !== 'string') return false;
  if (value.length > (field.max ?? LINK_MAX)) return false;
  const scheme = schemeOf(value);
  if (scheme === null || !schemesOf(field).includes(scheme)) return false;
  if (scheme === 'mailto') {
    const match = MAILTO.exec(value);
    return match !== null && hostOk(match[1] as string);
  }
  if (scheme === 'tel') return TEL.test(value);
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  if (url.href !== value) return false;
  if (url.username !== '' || url.password !== '') return false;
  return hostOk(url.hostname);
}

/**
 * The canonical form of an address a person typed, for the editor and the API to store: an `https` or `http`
 * address as the URL standard writes it (lower-case host, punycode, no default port), a `mailto:` address with its
 * scheme and its host in lower case, a `tel:` address with its scheme in lower case; `null` for anything else.
 * Surrounding spaces are removed. It doesn't judge the address: `linkOk` does, on what this returns.
 */
export function normaliseLink(text: string): string | null {
  const trimmed = text.trim();
  const colon = trimmed.indexOf(':');
  if (colon < 1) return null;
  const scheme = trimmed.slice(0, colon).toLowerCase();
  if (scheme === 'tel') return `tel${trimmed.slice(colon)}`;
  if (scheme === 'mailto') {
    // What follows the `@` is a host, which is lower case as the URL standard writes one; the local part is the person's own.
    const at = trimmed.indexOf('@', colon);
    return at < 0
      ? `mailto${trimmed.slice(colon)}`
      : `mailto${trimmed.slice(colon, at + 1)}${trimmed.slice(at + 1).toLowerCase()}`;
  }
  if (scheme !== 'https' && scheme !== 'http') return null;
  try {
    return new URL(trimmed).href;
  } catch {
    return null;
  }
}

/** The `rel` a link carries: a profile link says it is the page's owner's (`me`); every address is a person's, so `ugc noopener`. */
export function linkRel(field: Pick<LinkField, 'kind'>): string {
  return field.kind === 'profile_link' ? 'me ugc noopener' : 'ugc noopener';
}
