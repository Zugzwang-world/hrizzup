/** Where a page may lead: other sites, mail and phones, nothing else. Anything a person or their AI wrote goes through here. */
export function safeLink(to: unknown): string | null {
  if (typeof to !== 'string' || to.length > 2000) return null;
  try {
    const url = new URL(to.trim());
    return ['https:', 'mailto:', 'tel:'].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

export const away = (href: string) =>
  href.startsWith('https:')
    ? { href, target: '_blank', rel: 'noopener nofollow ugc' }
    : { href, rel: 'nofollow' };

/** The place a link leads to, as short as it can be said. */
export const placeOf = (href: string): string => {
  try {
    const url = new URL(href);
    return url.protocol === 'https:' ? url.hostname.replace(/^www\./, '') : url.pathname;
  } catch {
    return '';
  }
};
