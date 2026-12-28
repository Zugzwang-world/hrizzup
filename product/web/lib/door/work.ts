import { createHash } from 'node:crypto';
import { type Idea, ideasFor, suggest, take } from '@hrizzup/brain';
import {
  apply,
  isObject,
  mended,
  type Op,
  type Page,
  partsOf,
  type Records,
  recordOf,
  type Step,
} from '@hrizzup/page';
import { moves, type Shelf } from '@hrizzup/remix';
import { readMove } from '@hrizzup/remix/vocabulary';
import { shelf as cards } from '@hrizzup/shelf/all';
import { readLoose } from './loose.ts';
import { reachOf } from './reach.ts';
import { unflat } from './shape.ts';

/**
 * What a person's AI sends, worked out on their page: every move becomes steps, or one line that says why not and what to do instead.
 * Nothing is written here.
 */
export type Worked =
  | { ok: true; ops: Op[]; says: string; note?: string }
  | { ok: false; says: string };

export type WorkAs = {
  /** The files that may stand on the page. */
  files: readonly string[];
  /** The same words give the same ids, so a call that comes twice makes the same steps. */
  seed: string;
  /** What the person changed after what the AI has seen (`touched`), and that revision. */
  theirs?: { at: readonly string[]; rev: number };
  /** The time their browser runs on: hours said without one are meant in it. */
  zone?: string | undefined;
  /** What the person said when they began, which the AI was told too. */
  words?: string | undefined;
};

/** The page's own things and the elements, by name alone or with a version. */
export const everything = (shelf: Records) => ({
  get: (is: string, ver?: number) =>
    recordOf({ is, ver: ver ?? newest(is) }, shelf) ?? recordOf({ is, ver: newest(is) }, shelf),
});
const newest = (is: string) => cards.get(is)?.version ?? 1;
/** The shelf as the brain reads it. */
export const forBrain = (shelf: Records) => ({ cards: cards.cards, get: everything(shelf).get });

export function work(
  page: Page,
  shelf: Records,
  sent: readonly unknown[],
  { files, seed, theirs, zone, words }: WorkAs,
): { page: Page; done: Worked[] } {
  let now = page;
  let it: string | undefined;
  const all = everything(shelf) as unknown as Shelf;
  const reach = reachOf({ page, words });
  const one = (raw: unknown, n: number): Worked => {
    // A text cut through an emoji is mended: the page can't hold half of one.
    const whole = mended(unflat(typeof raw === 'string' ? (readLoose(raw) ?? raw) : raw));
    const { on } = isObject(whole) ? whole : {};
    const brought = reach.bring(
      whole,
      now.things.find((one) => one.id === on),
    );
    if ('no' in brought) return { ok: false, says: brought.no };
    const said = brought.ok;
    const idea = ideaIn(said);
    let made: Worked & { it?: string };
    if (idea) made = carryOut(now, shelf, idea);
    else {
      const read = readMove(said);
      if ('no' in read) return { ok: false, says: read.no };
      const answer = moves(now, all, read.ok, {
        by: 'ai',
        files,
        seed: `${seed}/${n}`,
        ...(it ? { it } : {}),
        ...(zone ? { zone } : {}),
      });
      if (!answer.ok) return { ok: false, says: answer.says };
      const about = answer.made.at(-1) ?? answer.on;
      made = {
        ok: true,
        ops: answer.ops as Op[],
        says: answer.says,
        ...(answer.note ? { note: answer.note } : {}),
        ...(about ? { it: about } : {}),
      };
    }
    if (!made.ok) return made;
    const { it: next, ...step } = made;
    if (theirs && meets(touched(step.ops), theirs.at)) {
      return {
        ok: false,
        says: theirsStays(theirs.rev),
      };
    }
    now = apply(now, step.ops).page;
    it = next ?? it;
    const more = [
      step.ops.some(
        ({ do: how, at }: { do: string; at?: string }) =>
          how === 'set' && /^facts\/hours\b/.test(at ?? ''),
      ) && `These are hours in ${now.facts.hours?.zone}.`,
      hidesNowhere(step, now) && UNSEEN,
    ].filter(Boolean);
    return more.length > 0
      ? { ...step, note: [step.note, ...more].filter(Boolean).join(' ') }
      : step;
  };
  const done = sent.map((raw, n): Worked => {
    try {
      return one(raw, n);
    } catch (error) {
      // One that trips us up never takes the others with it.
      console.error(`door: a move failed: ${error instanceof Error ? error.name : 'unknown'}`);
      return { ok: false, says: "This one didn't work here. Try it another way." };
    }
  });
  return { page: now, done };
}

/** Hours, place, phone and mail are only seen where the page's facts stand. */
const UNSEEN =
  'Nobody sees it yet: put the facts on the page with {"do":"own","what":"facts","where":"last"}.';
const hidesNowhere = ({ ops }: { ops: readonly Op[] }, page: Page) =>
  ops.some((op) => op.do === 'set' && /^facts\/(?:hours|place|phone|mail)\b/.test(op.at)) &&
  !page.things.some((one) => one.is === 'own/facts' && !one.hidden);

// ———— what somebody touched

export const theirsStays = (rev: number) =>
  `They changed this themselves meanwhile, so it stays. Look again. If they still want it, send it with seen ${rev}.`;

/** Where steps change something. A thing's place among the others is a spot of its own. */
export const touched = (ops: readonly Op[]): string[] =>
  ops.map((op) => {
    if (op.do === 'set' || op.do === 'cut') return op.at;
    if (op.do === 'add') return `${op.in}/${op.one.id}`;
    return op.do === 'drop' ? `${op.in}/${op.id}` : `${op.in}/${op.id}/ place`;
  });

/** Does one of these lie in, on or around one of those? */
export function meets(some: readonly string[], others: readonly string[]): boolean {
  const theirs = others.map(partsOf);
  return some.map(partsOf).some((one) =>
    theirs.some((other) => {
      const least = Math.min(one.length, other.length);
      return least > 0 && one.slice(0, least).every((part, i) => part === other[i]);
    }),
  );
}

/** What the person did after a revision; what an AI did, whoever's, isn't theirs. */
export const byHandSince = (steps: readonly Step[], rev: number): Step[] =>
  steps.filter((step) => step.n > rev && step.by.who !== 'ai');

// ———— ideas

/** Ideas that wait for hours in our own form or for a recording aren't for an AI. */
const canTell = (idea: Idea) => idea.asks?.takes !== 'hours' && idea.asks?.takes !== 'sound';

/** An idea's name for an AI. Its own can hold the person's words. */
export const nameOfIdea = ({ id, bound }: Pick<Idea, 'id' | 'bound'>): string =>
  createHash('sha256')
    .update(JSON.stringify([id, bound]))
    .digest('hex')
    .slice(0, 8);

const IDEA_TURNS = 8;
export function ideasOn(
  page: Page,
  shelf: Records,
  seed: string,
  about?: string,
  turn = 1,
): Idea[] {
  const shown: string[] = [];
  let ideas: Idea[] = [];
  for (let n = 1; n <= Math.min(Math.max(1, Math.round(turn)), IDEA_TURNS); n++) {
    ideas = suggest(page, undefined, 6, {
      shelf: forBrain(shelf),
      seed: `${seed}/${n}`,
      shown,
      ...(about ? { about } : {}),
    })
      .filter(canTell)
      .slice(0, 4);
    if (ideas.length === 0) break;
    shown.push(...ideas.map((one) => one.id));
  }
  return ideas;
}

function ideaIn(said: unknown): { what: string; to: unknown; says?: string } | null {
  if (typeof said !== 'object' || said === null) return null;
  const { do: word, what, on, to } = said as Record<string, unknown>;
  if (typeof word !== 'string' || word.trim().toLowerCase() !== 'idea') return null;
  const name = what ?? on;
  return { what: typeof name === 'string' ? name : '', to };
}

function carryOut(page: Page, shelf: Records, { what, to }: { what: string; to: unknown }): Worked {
  const moved = { ok: false, says: 'The page has moved on. Call ideas again.' } as const;
  const brain = forBrain(shelf);
  const idea = ideasFor(page, { shelf: brain }).find((one) => nameOfIdea(one) === what.trim());
  if (!idea) return moved;
  let answer: string | string[] | undefined;
  if (idea.asks) {
    const said =
      typeof to === 'string'
        ? to.trim()
        : Array.isArray(to)
          ? to
              .filter((one) => typeof one === 'string')
              .join('\n')
              .trim()
          : '';
    if (said === '')
      return { ok: false, says: `This one needs their answer in "to": ${idea.asks.ask}` };
    answer =
      idea.asks.takes === 'list'
        ? said
            .split(/\n|;/)
            .map((one) => one.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '').trim())
            .filter(Boolean)
            .slice(0, 60)
        : said;
  }
  const taken = take(idea, page, answer, { shelf: brain });
  return taken ? { ok: true, ops: taken.ops as Op[], says: taken.says } : moved;
}
