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
