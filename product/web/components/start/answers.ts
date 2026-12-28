import { type FileFacts, LIMITS } from '@hrizzup/page';
import type { Given, Givens, Result, Way } from './way.ts';
import { isAnswered, route } from './way.ts';

/** What the maker of the first pages is told, whatever way somebody came in. */
export type Answers = {
  kind: 'person' | 'business' | 'organisation';
  name: string;
  for: string[];
  loves: string[];
  words?: string;
  link?: string;
  files: string[];
  gift?: { to: string; from: string };
};

/** One thing we understood, and the answer it came from, so crossing it out takes back that answer. */
export type Told = { line: string; ask: string; choice?: string; own?: string };

export type Ran = {
  answers: Answers;
  files: Record<string, FileFacts>;
  told: Told[];
  result: Result | null;
};

/** What the photo is called while it only lies on this device. */
export const PHOTO = 'f_photo00000000000';
/** The letters a few words of theirs may have, and an address. */
const WORDS = 600;
/** The letters a thing somebody loves may have. Longer, they wrote a sentence, and it is read as one instead of standing in a list. */
const THING = 60;
const LINK = 2000;

/** What somebody typed as a page can hold it: no broken letters, no longer than there is room for, never cut inside a letter. */
function tidy(typed: string, most: number): string {
  let kept = '';
  for (const letter of typed
    .trim()
    .replace(/[\p{Cs}\p{Cc}]/gu, (one) => (one === '\n' ? one : ' '))) {
    if (kept.length + letter.length > most) break;
    kept += letter;
  }
  return kept.trim();
}

/** The words behind an answer: the choices as they read, then somebody's own. */
function lines(way: Way, id: string, given: Given | undefined): Omit<Told, 'ask'>[] {
  const choices = way.asks.find((ask) => ask.id === id)?.choices ?? [];
  return [
    ...(given?.picked ?? []).flatMap((one) => {
      const choice = choices.find((each) => each.id === one);
      return choice ? [{ line: choice.says, choice: one }] : [];
    }),
    ...(given?.own ?? []).flatMap((own) => {
      const line = tidy(own, LIMITS.said);
      return line ? [{ line, own }] : [];
    }),
  ];
}

/** An address as somebody types it, made whole; `null` when it isn't one. Only `https`. */
export function address(typed: string): string | null {
  const text = typed.trim();
  const whole = /^[a-z][a-z0-9+.-]*:/i.test(text) ? text : `https://${text}`;
  try {
    const url = new URL(whole.replace(/^http:/i, 'https:'));
    const named = /^[^.\s]+(\.[^.\s]+)+$/.test(url.hostname);
    const fits = url.href.length <= LINK;
    return url.protocol === 'https:' && named && fits && !url.username ? url.href : null;
  } catch {
    return null;
  }
}

/** The part of an address people know it by, short enough to stand on a button. */
export const host = (link: string): string =>
  tidy(new URL(link).hostname.replace(/^www\./, ''), LIMITS.says);

/** Which result somebody comes out at: the one most of their choices point to, the first of them when two are level. */
function outcome(way: Way, givens: Givens, passed: readonly string[]): Result | null {
  if (!way.results?.length) return null;
  const says = new Map<string, number>();
  const count = (tells: Way['asks'][number]['choices'], id: string, weight: number) => {
    const told = tells?.find((choice) => choice.id === id)?.tells ?? {};
    for (const word of Object.values(told).flat()) {
      says.set(String(word), (says.get(String(word)) ?? 0) + weight);
    }
  };
  for (const ask of way.asks) {
    if (!passed.includes(ask.id)) continue;
    const given = givens[ask.id];
    for (const id of given?.picked ?? []) count(ask.choices, id, 1);
    if (ask.as === 'between' && given?.at !== undefined) {
      const end = ask.choices?.[given.at < 50 ? 0 : 1];
      if (end) count(ask.choices, end.id, Math.abs(given.at - 50) / 50);
    }
  }
  const near = (result: Result) =>
    Object.values(result.when)
      .flat()
      .reduce<number>((sum, word) => sum + (says.get(String(word)) ?? 0), 0);
  const best = [...way.results].sort((a, b) => near(b) - near(a))[0];
  return best && near(best) > 0 ? best : null;
}

/** Whoever answers "What do you love?" with a sentence has told us something in their own words: there it goes, as long as there is room. */
function asWords(answers: Answers): Pick<Answers, 'loves' | 'words'> {
  const loves: string[] = [];
  let { words } = answers;
  for (const love of answers.loves) {
    const more = words ? `${words}\n\n${love}` : love;
    if (love.length > THING && more.length <= WORDS) words = more;
    else loves.push(love);
  }
  return words ? { loves, words } : { loves };
}

/** What a way's answers come to. Only the questions somebody passed count: an answer on a road not taken stays asleep. */
export function run(way: Way, givens: Givens): Ran {
  const passed = route(way, givens);
  const answers: Answers = { kind: 'person', name: '', for: [], loves: [], files: [] };
  const files: Ran['files'] = {};
  const told: Told[] = [];
  let from = '';
  for (const id of passed) {
    const ask = way.asks.find((one) => one.id === id);
    const given = givens[id];
    if (!ask?.fills || !isAnswered(given)) continue;
    const typed = tidy(given?.typed ?? '', ask.fills === 'words' ? WORDS : LIMITS.name);
    if (ask.fills === 'kind') {
      const kind = given?.picked?.[0];
      if (kind === 'business' || kind === 'organisation') answers.kind = kind;
    } else if (ask.fills === 'for' || ask.fills === 'loves') {
      const room = LIMITS[ask.fills] - answers[ask.fills].length;
      const said = lines(way, id, given).slice(0, room);
      answers[ask.fills].push(...said.map(({ line }) => line));
      told.push(...said.map((one) => ({ ...one, ask: id })));
    } else if (ask.fills === 'photo' && given?.photo) {
      answers.files.push(PHOTO);
      files[PHOTO] = { id: PHOTO, sort: 'picture', ...given.photo };
    } else if (ask.fills === 'name') answers.name = typed;
    else if (ask.fills === 'from') from = typed;
    else if (ask.fills === 'words') {
      answers.words = typed;
      told.push({ line: typed, ask: id });
    } else if (ask.fills === 'link') {
      const link = address(given?.typed ?? '');
      if (link) {
        answers.link = link;
        told.push({ line: host(link), ask: id });
      }
    }
  }
  if (from) answers.gift = { to: answers.name, from };
  return {
    answers: { ...answers, ...asWords(answers) },
    files,
    told,
    result: outcome(way, givens, passed),
  };
}

/** Takes back one thing we understood. */
export function crossOut(givens: Givens, { ask, choice, own }: Told): Givens {
  const given = givens[ask];
  if (!given) return givens;
  const { typed: _, ...rest } = given;
  const left: Given = choice
    ? { ...given, picked: given.picked?.filter((one) => one !== choice) }
    : own !== undefined
      ? { ...given, own: given.own?.filter((one) => one !== own) }
      : rest;
  return { ...givens, [ask]: left };
}
