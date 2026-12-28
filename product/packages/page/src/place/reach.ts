import type { Facts } from '../types.ts';
import { type Cut, digitsIn, saysNumber, typedPhone } from './numbers.ts';

/**
 * How somebody can be reached, wherever it is written: an address that calls or writes to them, a number, a mail. A link that switches
 * their reach off takes all of it out of every text on the page; one that switches off only the number takes out that number, however
 * it was typed.
 *
 * Every pattern here meets what strangers wrote, up to a whole page of it. None may start again inside what it has just read, so the
 * time grows with the text and no faster (`reach.test.ts` holds each to it).
 */
export type Reach = {
  /** Every way to reach anybody goes, and not only what is named here. */
  all: boolean;
  /** What is off: these go wherever they are typed. */
  facts: Pick<Facts, 'phone' | 'mail' | 'place'>;
};

/** Chats that are opened by a link. */
const CHATS =
  '(?:(?:[\\w-]+\\.)*(?:wa\\.me|whatsapp\\.com|signal\\.(?:me|group)|t\\.me|telegram\\.(?:me|dog)|m\\.me|messenger\\.com|line\\.me|lin\\.ee|zalo\\.me|kakao\\.com|u\\.wechat\\.com|viber\\.me|join\\.skype\\.com|ig\\.me))';
const IS_CHAT = new RegExp(`^${CHATS}$`, 'i');
const CALLS = '(?:tel|mailto|sms|whatsapp|viber|tg|sgnl|skype|facetime|line):';
const IS_CALL = new RegExp(`^\\s*${CALLS}`, 'i');
/** An address, with its `https://` or, for what calls and chats, as people type it. */
const ADDRESS = new RegExp(
  `(?:https?:\\/\\/|(?<![\\p{L}\\p{N}._@-])(?:${CALLS}(?=[+\\w/])|${CHATS}\\/))[^\\s<>"]+`,
  'giu',
);
const LETTER = "[\\p{L}\\p{M}\\p{N}._%+'’-]";
const MAIL = new RegExp(
  `(?<!${LETTER})${LETTER}+[@＠][\\p{L}\\p{M}\\p{N}-]+(?:\\.[\\p{L}\\p{M}\\p{N}-]+)+`,
  'gu',
);
/** "LINE: @mali", "WhatsApp id: mali99". */
const NAMED =
  /(?<![\p{L}\p{N}])(?:line|whatsapp|telegram|signal|wechat|viber|zalo|kakao(?:talk)?|skype)(?:[ :：]{1,3}@|[ .]?id[ :：]{1,3}@?)[\w.-]{2,}/giu;

/** Whether an address calls or writes to somebody. */
export function isReaching(address: string): boolean {
  if (IS_CALL.test(address)) return true;
  const [, host = ''] = /^\s*(?:https?:\/\/)?(?:[^/?#@]*@)?([^/?#:]+)/i.exec(address) ?? [];
  return IS_CHAT.test(host);
}

const literal = (text: string) => text.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');

/** A mail as people write it: with its `@` and dots, or with "at" and "dot" so that no machine finds it. */
function typedMail(mail: string): RegExp[] {
  const [name = '', host = ''] = mail.trim().split('@');
  if (name === '' || host === '') return [];
  const dots = (text: string) =>
    text.split('.').map(literal).join('(?: ?\\. ?| ?[[({]? ?dot ?[\\])}]? ?)');
  return [
    new RegExp(
      `${dots(name)} ?[[({]? ?(?:[@＠]| at ?|(?<=[[({] ?)at) ?[\\])}]? ?${dots(host)}`,
      'giu',
    ),
  ];
}

/** A place as people write it: whole, over two lines, or only its street when that has a number. */
function typedPlace(words: string): RegExp[] {
  const as = (text: string) => {
    const parts = text.split(/[\s,;·]+/).filter(Boolean);
    return parts.length === 0 || text.trim().length < 6
      ? []
      : [new RegExp(parts.map(literal).join('[\\s,;·]+'), 'giu')];
  };
  const [street = ''] = words.trim().split(/[,;\n]/);
  return [...as(words), ...(/\d/.test(street) && /\p{L}/u.test(street) ? as(street) : [])];
}

/** Takes what is off out of texts. Answers the text that is left, tidied; `null` when nothing of it was more than that. */
export function reachless({ all, facts }: Reach): (text: string) => string | null {
  const { phone = '', mail = '', place } = facts;
  const findPhone = typedPhone(phone);
  const written = [...typedMail(mail), ...typedPlace(place?.words ?? '')];
  const map = place?.map?.trim().toLowerCase() ?? '';
  if (!all && !findPhone && written.length === 0 && map === '') return (text) => text;

  const isOffAddress = (address: string) =>
    (all && isReaching(address)) ||
    (findPhone !== null && findPhone(digitsIn(unescaped(address))).length > 0) ||
    written.some((one) => unescaped(address).search(one) >= 0) ||
    (map !== '' && address.toLowerCase().includes(map));

  const cutsIn = (text: string): Cut[] => {
    const plain = digitsIn(text);
    const found: Cut[] = [];
    for (const pattern of all ? [...written, MAIL, NAMED] : written) {
      for (const one of text.matchAll(pattern)) found.push([one.index, one.index + one[0].length]);
    }
    if (findPhone) found.push(...findPhone(plain));
    if (all) found.push(...saysNumber(plain));
    return found;
  };

  const cut = (text: string): string => {
    const found: Cut[] = [];
    let at = 0;
    const inside = (from: number, to: number) => {
      for (const [a, b] of cutsIn(text.slice(from, to))) found.push([from + a, from + b]);
    };
    for (const one of text.matchAll(ADDRESS)) {
      const end = one.index + one[0].length;
      inside(at, one.index);
      if (isOffAddress(one[0])) found.push([one.index, end]);
      at = end;
    }
    inside(at, text.length);
    if (found.length === 0) return text;
    let left = '';
    at = 0;
    for (const [from, to] of found.sort(([a], [b]) => a - b)) {
      if (from > at) left += text.slice(at, from);
      // A digit of two halves goes with both.
      at = Math.max(at, /[\udc00-\udfff]/.test(text[to] ?? '') ? to + 1 : to);
    }
    return left + text.slice(at);
  };

  // A list stands in many things, and its texts are the same each time.
  const known = new Map<string, string | null>();
  return (text) => {
    const before = known.get(text);
    if (before !== undefined) return before;
    const left = cut(text);
    const now = left === text ? text : tidied(left);
    known.set(text, now);
    return now;
  };
}

/** `%20` and the like as what they stand for; an address that is written wrongly stays as it is. */
function unescaped(address: string): string {
  try {
    return decodeURIComponent(address);
  } catch {
    return address;
  }
}

function tidied(text: string): string | null {
  const left = text
    .replace(/\([ \t]*\)|\[[ \t]*\]/g, '')
    .replace(/[ \t]{2,}/g, ' ')
    // What stood between two numbers stands alone now.
    .replace(/([|/·•]) [|/·•](?= )/g, '$1')
    .replace(/^[|/·•][ \t]|(?:^|[ \t])[|/·•][ \t]*$/gm, '')
    .replace(/[ \t]+$/gm, '')
    .replace(/ ([,.;:!?])/g, '$1')
    .trim();
  return /[\p{L}\p{N}]/u.test(left) ? left : null;
}
