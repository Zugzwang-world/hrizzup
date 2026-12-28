import { goesOf } from '@hrizzup/brain';
import type { Answers, FileFacts, Files } from '@hrizzup/page';

/**
 * What there is to make a page from: somebody's answers, looked at once. Nothing is added to them. Every part of a page asks here for
 * what it can use, and what one part has used the next one doesn't show again.
 */
export type Stuff = {
  answers: Answers;
  /** Their own words, and how they are written. */
  words?: Said;
  photos: Photo[];
  loves: string[];
  /** The things they love as one line: "Chess, moss and old maps". Empty when there are none. */
  line: string;
  wants: ReadonlySet<Want>;
  link?: { to: string; says: string };
  city?: string;
};

export type Said = {
  all: string;
  /** The first sentence, and what comes after it. */
  first: string;
  rest: string;
  /** Written in lines: a poem, a list. It keeps them. */
  lines: boolean;
};

export type Photo = {
  id: string;
  wide: number;
  tall: number;
  /** Sharp enough to fill a laptop's window; `false`: it is shown no larger than it is. */
  good: boolean;
  /** Width by height. */
  ratio: number;
  colours: readonly string[];
};

/** What somebody wants from their page, in a few plain kinds. */
const WANTS = {
  work: /\b(find me work|hired?|jobs?|clients?|commissions?)\b/i,
  show: /\b(show|portfolio|make|made|done)\b/i,
  sell: /\b(customers?|bring people|sell|orders?|bookings?|visitors?)\b/i,
  meet: /\b(meet|friends?|together|members?|join)\b/i,
  tell: /\b(story|began|about me|remember)\b/i,
  links: /\b(links?|one place)\b/i,
  teach: /\b(know|teach|learn|advice)\b/i,
  play: /\b(fun|play|laugh)\b/i,
  news: /\b(what[’']s on|open|dates?|news|events?)\b/i,
  write: /\b(messages?|write|letters?)\b/i,
  feast: /\b(birthday|anniversary|wedding|goodbye|christmas)\b/i,
  thank: /\b(thanks?|thank you)\b/i,
} as const;
export type Want = keyof typeof WANTS;

/** Names among everyday words, which keep their capital in the middle of a line. */
const PROPER = /^(christmas|halloween|minecraft|nintendo|playstation|xbox|lego|linux|netflix)\b/i;

/** "Chess", "Moss", "The sea" as one line: "Chess, moss and the sea". Only everyday words lose their capital. */
export function together(words: readonly string[]): string {
  const small = words.map((word, at) =>
    at > 0 &&
    /^\p{Lu}\p{Ll}/u.test(word) &&
    !PROPER.test(word) &&
    (/^(The|My|Our|Old|Making|Loud|Bad|Good) /.test(word) || goesOf([word]).length > 0)
      ? word.charAt(0).toLowerCase() + word.slice(1)
      : word,
  );
  const last = small.at(-1);
  if (small.length < 2 || !last) return small.join('');
  return `${small.slice(0, -1).join(', ')} and ${last}`;
}

/** A first sentence is told by its end; without one the whole text is it. */
function said(text: string): Said {
  const all = text.trim();
  const found = /^[\s\S]+?[.!?…]["”’)]?(?=\s+\S)/u.exec(all);
  const first = found ? found[0] : all;
  return { all, first, rest: all.slice(first.length).trim(), lines: /[^\n]\n[^\n]/.test(all) };
}

/** Smaller than this it is grainy across a laptop's window. */
const LARGE = 1000;

function photoOf(file: FileFacts): Photo {
  const { id, wide = 800, tall = 800, colours = [] } = file;
  return { id, wide, tall, good: Math.max(wide, tall) >= LARGE, ratio: wide / tall, colours };
}

/** How a link is called when nobody said: where it leads. */
function saysOf(link: string): string {
  const { hostname, pathname } = new URL(link);
  const place = hostname.replace(/^www\./, '');
  const path = decodeURI(pathname).replace(/\/$/, '');
  return `${place}${path}`.length <= 34 ? `${place}${path}` : place;
}

export function stuffOf(answers: Answers, files: Files): Stuff {
  const loves = [...new Set(answers.loves.map((one) => one.trim()).filter(Boolean))];
  const wants = new Set(
    (Object.keys(WANTS) as Want[]).filter((want) => answers.for.some((one) => WANTS[want].test(one))),
  );
  const words = answers.words?.trim();
  return {
    answers,
    ...(words ? { words: said(words) } : {}),
    photos: answers.files.flatMap((id) => {
      const file = files[id];
      return file && (file.sort === 'picture' || file.sort === 'cut') ? [photoOf(file)] : [];
    }),
    loves,
    line: answers.line?.trim() || together(loves.slice(0, 4)),
    wants,
    ...(answers.link ? { link: { to: answers.link, says: saysOf(answers.link) } } : {}),
    ...(answers.city?.trim() ? { city: answers.city.trim() } : {}),
  };
}
