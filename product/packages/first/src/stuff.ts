import { goesOf } from '@hrizzup/brain';
import type { Answers, FileFacts, Files } from '@hrizzup/page';
import { WORRIES } from './suits.ts';

/**
 * What there is to make a page from: somebody's answers, looked at once. Nothing is added to them. Every part of a page asks here for
 * what it can use, and what one part has used the next one doesn't show again.
 */
export type Stuff = {
  answers: Answers;
  /** Their own words, and how they are written. */
  words?: Said;
  photos: Photo[];
  /** The names of what they love. What is a whole sentence stands among their words instead. */
  loves: string[];
  /** What the list of them is called: "What I love". */
  called: string;
  /**
   * The things they love as one line: "Chess, moss and old maps". Empty when there are none, and with a single one: alone under a name
   * it reads like a label somebody forgot there.
   */
  line: string;
  wants: ReadonlySet<Want>;
  link?: { to: string; says: string };
  city?: string;
  /** Their words speak of a loss: the page stays quiet. */
  grave: boolean;
  /** People come to them with a worry. */
  worries: boolean;
};

export type Said = {
  all: string;
  /** The first sentence, and what comes after it. */
  first: string;
  rest: string;
  /** One sentence after another. */
  each: string[];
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

const LEADS = /^(the|my|our|old|making|loud|bad|good) /i;

/**
 * "Chess", "Moss", "The sea" as one line: "Chess, moss and the sea". Only everyday words lose their capital; when one of them may be a
 * name, each stands as it was written: "Making things. Trams. Lisbon."
 */
export function together(words: readonly string[]): string {
  const capital = (word: string) => /^\p{Lu}\p{Ll}/u.test(word);
  const everyday = (word: string) =>
    !capital(word) || (!PROPER.test(word) && (LEADS.test(word) || goesOf([word]).length > 0));
  const [first = '', ...more] = words;
  if (more.length === 0) return first;
  if (!more.every(everyday)) return words.map((word) => `${word.replace(/[.]$/, '')}.`).join(' ');
  const small = more.map((word) =>
    capital(word) ? word.charAt(0).toLowerCase() + word.slice(1) : word,
  );
  return `${[first, ...small.slice(0, -1)].join(', ')} and ${small.at(-1)}`;
}

const LOSS =
  /\b(died|dead|death|passed away|funeral|grie(f|ve|ving)|in (loving )?memory|memorial|widow(er)?|cancer|suicide|lost (my|our|her|his|their))\b/i;

/** A sentence is told by its end, or by the end of its paragraph; a text without one is a single sentence. */
const SENTENCE = /[\s\S]+?(?:[.!?…]["”’)]?(?=\s)|$)/gu;
function said(text: string): Said {
  const all = text.trim();
  const each = all
    .split(/\n\s*\n/)
    .flatMap((part) => part.match(SENTENCE) ?? [part])
    .map((one) => one.trim())
    .filter(Boolean);
  const first = each[0] ?? all;
  return {
    all,
    first,
    rest: all.slice(first.length).trim(),
    each,
    lines: /[^\n]\n[^\n]/.test(all),
  };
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
  const whole = hostname.replace(/^www\./, '');
  // the end of an address says whose it is
  const place = whole.length > 48 ? `…${whole.slice(-46)}` : whole;
  const path = decodeURI(pathname).replace(/\/$/, '');
  return `${place}${path}`.length <= 34 ? `${place}${path}` : place;
}

function calledOf({ kind, gift }: Answers): string {
  if (gift && gift.to.length <= 40) return `What ${gift.to} loves`;
  return kind === 'person' ? 'What I love' : 'What we’re about';
}

/** Longer than this it isn't the name of something any more, but a sentence about it: "Seventy-one years of the same mountain". */
const NAMES = 32;

export function stuffOf(answers: Answers, files: Files): Stuff {
  const given = [...new Set(answers.loves.map((one) => one.trim()).filter(Boolean))];
  const loves = given.filter((one) => one.length <= NAMES);
  const wants = new Set(
    (Object.keys(WANTS) as Want[]).filter((want) =>
      answers.for.some((one) => WANTS[want].test(one)),
    ),
  );
  // a present is there to be played with
  if (answers.gift || wants.has('feast')) wants.add('play');
  const words = [answers.words?.trim(), ...given.filter((one) => one.length > NAMES)]
    .filter(Boolean)
    .join('\n\n');
  return {
    answers,
    ...(words ? { words: said(words) } : {}),
    photos: answers.files.flatMap((id) => {
      const file = files[id];
      return file && (file.sort === 'picture' || file.sort === 'cut') ? [photoOf(file)] : [];
    }),
    loves,
    called: calledOf(answers),
    grave: LOSS.test([words, answers.line, answers.gift?.words].join(' ')),
    worries:
      answers.kind !== 'person' &&
      WORRIES.test([answers.name, answers.line, words, ...loves].join(' ')),
    line: answers.line?.trim() || (loves.length > 1 ? together(loves.slice(0, 4)) : ''),
    wants,
    ...(answers.link ? { link: { to: answers.link, says: saysOf(answers.link) } } : {}),
    ...(answers.city?.trim() ? { city: answers.city.trim() } : {}),
  };
}
