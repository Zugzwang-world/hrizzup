import { createHash } from 'node:crypto';
import type { Page } from '@hrizzup/page';

/**
 * Phone numbers and mail addresses for an AI that isn't told them. In what it reads, a few words in brackets stand in their place, and
 * where it writes those words the real one stands again. So it can tidy "Write to …", move it or leave it out, without ever knowing
 * where the person can be reached.
 */
export type Reach = {
  /** A text as it may be read out. */
  hide(text: string): string;
  /** The same with every text in it, before anything is made shorter: half a number is no longer known as one. */
  hideAll<T>(held: T): T;
  /**
   * What the AI sent, with the real ones in it, written as they are in `near`, the thing it is about. `no`: words that stand for none
   * that is on the page now.
   */
  bring(sent: unknown, near?: unknown): { ok: unknown } | { no: string };
};

/** Also one that was cut off. */
const MAIL = /(?<![\p{L}\p{N}._%+-])[\p{L}\p{N}._%+-]+@(?:[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)*)?/gu;
const NUMBER = /(?:\(\+?\d{1,5}\)|\+?\d)[\d \t\u00a0().\-/\u2010-\u2015\u2212]*\d/g;
const STANDS =
  /\((?:their phone|(?:an?|the|their|another) (?:mail address|phone number)|(?:mail address|phone number) [a-z0-9]{2,8})\)/gi;

/** For an answer that has some of those words in it. */
export const saysHow = (text: string): string =>
  text.search(STANDS) < 0
    ? ''
    : '\nBrackets like (their phone) or (a mail address) stand for what you aren’t told. Write them as they are, and the real one stands there.';

const digitsOf = (text: string) => text.replace(/\D/g, '');
/** The same number is written in many ways; its end is always the same. */
const endOf = (digits: string) => digits.slice(-7);

const DATE = /\d{1,2}[./-]\d{1,2}[./-](?:19|20)\d{2}|(?:19|20)\d{2}[./-]\d{1,2}[./-]\d{1,2}/;
/** What stands before the number in an address that opens a chat or a call: whatever follows is one. */
const LEADS = /(?:wa\.me\/|t\.me\/|signal\.me\/#p\/|phone=|number=|tel:|sms:|%2B)$/i;
/** Reads like a phone number: +44…, 020…, (555) 123-4567, 98765 43210. Not a price, a date or a part of an address or a name. */
function isPhone(text: string, before: string): boolean {
  const isLed = LEADS.test(before);
  if (/[\p{L}\p{N}_/=-]$/u.test(before) && !isLed) return false;
  if (DATE.test(text)) return false;
  const digits = digitsOf(text);
  if (digits.length > 15) return false;
  if (/^\(?\+/.test(text) || text.startsWith('00')) return digits.length >= 8;
  if (/^\(?0[\d)]/.test(text)) return digits.length >= 9;
  if (isLed) return digits.length >= 8;
  return /^(?:\(\d{3}\) ?|\d{3}[ .-]?)\d{3}[ .-]?\d{4}$|^\d{5}[ -]\d{5}$/.test(text);
}

const textsOf = (held: unknown): string[] => {
  if (typeof held === 'string') return [held];
  return typeof held === 'object' && held !== null ? Object.values(held).flatMap(textsOf) : [];
};
function within(held: unknown, to: (text: string) => string): unknown {
  if (typeof held === 'string') return to(held);
  if (Array.isArray(held)) return held.map((one) => within(one, to));
  if (typeof held !== 'object' || held === null) return held;
  return Object.fromEntries(Object.entries(held).map(([name, value]) => [name, within(value, to)]));
}

type Found = { sort: 'mail address' | 'phone number'; key: string };
/** Each one in a text goes through `to`, and what that answers stands there instead. */
function each(text: string, phone: string, to: (one: Found, as: string) => string): string {
  const isTheirs = (digits: string) => phone.length >= 5 && digits.includes(endOf(phone));
  return text
    .replace(MAIL, (as) => to({ sort: 'mail address', key: as.toLowerCase() }, as))
    .replace(NUMBER, (as, at: number, all: string) => {
      const digits = digitsOf(as);
      if (isTheirs(digits)) return to({ sort: 'phone number', key: endOf(phone) }, as);
      return isPhone(as, all.slice(Math.max(0, at - 13), at))
        ? to({ sort: 'phone number', key: endOf(digits) }, as)
        : as;
    });
}

const tagOf = (key: string, letters: number) =>
  BigInt(`0x${createHash('sha256').update(key).digest('hex')}`)
    .toString(36)
    .slice(-letters);

/** Those of one page. `words`: what its owner said when they began, which an AI is told too. */
export function reachOf({ page, words = '' }: { page: Page; words?: string | undefined }): Reach {
  const phone = digitsOf(page.facts.phone ?? '');
  const all = new Map<string, Found & { as: string }>();
  // The facts come first: that is how their owner writes it.
  for (const text of [...textsOf(page.facts), ...textsOf(page), words]) {
    each(text, phone, (one, as) => {
      const name = `${one.sort} ${one.key}`;
      if (!all.has(name)) all.set(name, { ...one, as });
      return as;
    });
  }
  const called = new Map<string, string>();
  const real = new Map<string, Found & { as: string }>();
  for (const [name, { sort, key, as }] of all) {
    const isTheirs = sort === 'phone number' && phone !== '' && key === endOf(phone);
    const others = [...all.values()].filter((one) => one.sort === sort && one.key !== key);
    let tag = 2;
    while (others.some((one) => tagOf(one.key, tag) === tagOf(key, tag)) && tag < 8) tag++;
    let says = others.length > 0 ? `(${sort} ${tagOf(key, tag)})` : `(a ${sort})`;
    if (isTheirs) says = '(their phone)';
    called.set(name, says);
    real.set(says, { sort, key, as });
  }
  const hide = (text: string) =>
    each(
      text,
      phone,
      // One that isn't on the page now, such as in a line about what stood there before.
      ({ sort, key }) => called.get(`${sort} ${key}`) ?? `(another ${sort})`,
    );
  /** By the name it has now, or by one it had before another came or went. Never a guess between two. */
  const meant = (says: string) => {
    const exact = real.get(says);
    if (exact) return exact;
    const [, one, sort, tag] =
      /^\((?:(an?|the|their) )?(mail address|phone number)(?: (\w+))?\)$/.exec(says) ?? [];
    if (!one && !tag) return undefined;
    const some = [...all.values()].filter(
      (it) => it.sort === sort && (!tag || tagOf(it.key, tag.length) === tag),
    );
    return some.length === 1 ? some[0] : undefined;
  };
  return {
    hide,
    hideAll: <T>(held: T) => within(held, hide) as T,
    bring(sent, near) {
      let no: string | undefined;
      const here = new Map<string, string>();
      for (const text of textsOf(near)) {
        each(text, phone, ({ sort, key }, as) => {
          if (!here.has(`${sort} ${key}`)) here.set(`${sort} ${key}`, as);
          return as;
        });
      }
      const ok = within(sent, (text) =>
        text.replace(STANDS, (says, at: number) => {
          const found = meant(says.toLowerCase());
          if (!found) {
            no ??= says;
            return says;
          }
          const as = here.get(`${found.sort} ${found.key}`) ?? found.as;
          // Grown together with a word it would be none any more, and be told the next time.
          const [before, after] = [text.slice(0, at), text.slice(at + says.length)];
          const isGrown = /[\p{L}\p{N}_]$/u.test(before) && !LEADS.test(before);
          return `${isGrown ? ' ' : ''}${as}${/^[\p{L}\p{N}_]/u.test(after) ? ' ' : ''}`;
        }),
      );
      return no === undefined
        ? { ok }
        : {
            no: `${no} stands for one you aren't told, and none by that name is on the page now. ${real.size > 0 ? `There ${real.size > 1 ? 'are' : 'is'} ${[...real.keys()].slice(0, 6).join(', ')}.` : 'The page has none.'} Write that, or leave it out.`,
          };
    },
  };
}
