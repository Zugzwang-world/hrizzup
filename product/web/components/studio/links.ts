import type { Json, Page } from '@hrizzup/page';

/** "example.com" is an address too, and a mail address leads to a mail. */
export function asLink(text: string): string | null {
  const typed = text.trim();
  if (!typed) return '';
  if (/^[^\s@/]+@[^\s@/]+\.[^\s@/]{2,}$/.test(typed)) return `mailto:${typed}`;
  if (/^\+?[\d\s()/-]{6,}$/.test(typed)) return `tel:${typed.replace(/[^\d+]/g, '')}`;
  if (/^(mailto|tel):\S+$/i.test(typed)) return typed;
  const whole = /^https?:\/\//i.test(typed)
    ? typed.replace(/^http:/i, 'https:')
    : `https://${typed}`;
  try {
    const url = new URL(whole);
    return url.protocol === 'https:' && url.hostname.includes('.') && !/\s/.test(typed)
      ? url.href
      : null;
  } catch {
    return null;
  }
}

/** A link as its owner reads it: the number, the mail address, or the address itself. */
export const asRead = (link: string): string => link.replace(/^(tel|mailto):/i, '');

/**
 * Where a button leads, as the page keeps it. The page's own number or mail address stays that: it changes with it, and a link that
 * hides it hides the button too.
 */
export function leadsTo(link: string, { phone, mail }: Page['facts']): Json {
  if (phone && link === asLink(phone)) return { $from: 'facts/phone', as: 'link' };
  if (mail && link === asLink(mail)) return { $from: 'facts/mail', as: 'link' };
  return link;
}
