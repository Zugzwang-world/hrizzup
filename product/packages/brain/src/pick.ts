import { apart, cardOf, matches, stepsApart, takesOf } from './card.ts';
import { chance, draw } from './chance.ts';
import { cardFor } from './knowledge/cards.ts';
import { goesOf } from './lexicon.ts';
import type { ListLike, PageLike, RecordLike, ShelfLike } from './page.ts';
import { isAbout, recipeFor } from './pour.ts';
import { see, textsIn } from './see.ts';
import type { AnswersLike, Broken, Facets, Picked } from './types.ts';
import type { Goes, Job } from './words.ts';

export type PickFor = {
  /** Only things that do one of these jobs: a role of the first page. */
  job?: readonly Job[];
  n?: number;
  seed?: string;
  not?: readonly string[];
  /** Only things that hold this: 'list', 'picture', 'song'. */
  takes?: string;
  /** Only things in which this list would look meant. */
  list?: ListLike;
};

function saidIn({ loves = [], for: purposes = [], line, words }: AnswersLike): string[] {
  return [...loves, ...purposes, line, words].filter((one): one is string => Boolean(one));
}

/** Somebody it was thought of for: one longer word of theirs stands in "baker taking orders". */
function suited(suits: RecordLike['suits'], said: readonly string[]): boolean {
  const theirs = new Set(said.flatMap((one) => one.toLowerCase().match(/\p{L}{4,}/gu) ?? []));
  return Boolean(suits?.some((who) => who.split(' ').some((word) => theirs.has(word))));
}

/** What somebody told us when they came in, in the brain's words. */
export function lifeOf(answers: AnswersLike): Facets {
  const goes = new Set<Goes>([...(answers.told?.goes ?? []), ...goesOf(saidIn(answers))]);
  return { ...answers.told, goes: [...goes] };
}

/**
 * Things of the shelf that suit what somebody told us, each unlike the others. It never says which is
 * best: among those that fit, chance decides, so two people with the same answers don't get the same
 * page.
 */
export function pick(answers: AnswersLike, shelf: ShelfLike, more: PickFor = {}): Picked[] {
  const life = lifeOf(answers);
  const next = chance(more.seed ?? `${answers.name}|${answers.line ?? ''}`);
  const not = new Set(more.not);
  const said = saidIn(answers);
  // A piece with bread of its own is right for a baker, or for somebody who brings their pictures.
  const pictured = (answers.files?.length ?? 0) >= 3;
  let left = shelf.cards
    .filter((record) => !record.waits && !not.has(record.key))
    .filter(
      (record) => isAbout(record.bound, said) || (pictured && takesOf(record).includes('pictures')),
    )
    .filter((record) => !more.list || recipeFor(record, more.list, shelf))
    .map((record) => ({ record, card: cardFor(record.key) ?? cardOf(record) }))
    .filter(({ card }) => !more.job || card.job.some((job) => more.job?.includes(job)))
    .filter(({ record }) => !more.takes || takesOf(record).includes(more.takes));
  const picked: Picked[] = [];
  while (picked.length < (more.n ?? 6) && left.length > 0) {
    const chosen = draw(
      left,
      ({ record, card }) => {
        const steps = life.goes?.length ? stepsApart(life, card) : 1;
        const meant = suited(record.suits, said) ? 3 : 1;
        const unlike = Math.min(1, ...picked.map((one) => apart(one.card, card)));
        const mood = life.mood?.length ? 0.3 + matches({ mood: life.mood }, card) : 1;
        return meant * 4 ** -Math.min(3, steps) * mood * (0.1 + unlike) ** 2;
      },
      next,
    );
    if (!chosen) break;
    left = left.filter((one) => one !== chosen);
    const shared = chosen.card.goes.find((word) => life.goes?.includes(word));
    picked.push({
      is: chosen.record.key,
      ver: chosen.record.version,
      card: chosen.card,
      why: shared
        ? `You told us about ${shared}. This is for ${chosen.card.job[0] ?? 'that'}.`
        : `For ${chosen.card.job[0] ?? 'your page'}.`,
    });
  }
  return picked;
}

const NEEDS_FILE = new Set(['own/picture', 'own/cut', 'own/ink', 'own/sound']);

/**
 * The only two things the brain ever says about a page: what on it answers what somebody told us, and
 * what is broken. It has no opinion on whether a page is beautiful, and no number for it.
 */
export function fits(
  page: PageLike,
  answers?: AnswersLike,
  shelf?: ShelfLike,
): { fits: string[]; missing: string[]; broken: Broken[] } {
  const seen = see(page, shelf);
  const broken: Broken[] = [];
  for (const thing of seen.things) {
    const texts = textsIn(thing.fill).filter((text) => text.trim() !== '');
    const from = JSON.stringify(thing.fill).includes('"$from"');
    const poured = JSON.stringify(thing.fill).match(/"\$from":"lists\/([a-z0-9_]+)/);
    if (poured && !page.lists.some((list) => list.id === poured[1])) {
      broken.push({
        code: 'lost',
        id: thing.id,
        says: 'It shows a list that isn’t there any more.',
      });
    } else if (thing.is === 'own/title' && texts.length === 0 && !from) {
      broken.push({ code: 'empty', id: thing.id, says: 'The title has no words.' });
    } else if (
      NEEDS_FILE.has(thing.is) &&
      !/"f_[a-z0-9]+|\$from/.test(JSON.stringify(thing.fill))
    ) {
      broken.push({ code: 'empty', id: thing.id, says: 'There is nothing in it yet.' });
    }
  }
  const life = answers ? lifeOf(answers) : undefined;
  const fit: string[] = [];
  const missing: string[] = [];
  for (const goes of life?.goes ?? []) {
    (seen.card.goes.includes(goes) ? fit : missing).push(goes);
  }
  for (const list of page.lists) {
    const shown = seen.found.find((one) => one.id === list.id)?.traits.has('shown');
    if (list.items.length > 0) (shown ? fit : missing).push(list.name);
  }
  return { fits: fit, missing, broken };
}
