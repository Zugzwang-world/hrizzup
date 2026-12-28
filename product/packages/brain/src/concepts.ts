import { apart, stepsApart } from './card.ts';
import { chance, draw } from './chance.ts';
import { cardFor } from './knowledge/cards.ts';
import type { Json, ListLike, Op, PageLike, ShelfLike, Way } from './page.ts';
import type { Learnt } from './pattern.ts';
import { pointer, recipeFor } from './pour.ts';
import { cardOfThing, poursIn, see } from './see.ts';
import type { Card, Concept } from './types.ts';
import { wayId } from './ways.ts';
import type { Kind } from './words.ts';

type Plain = {
  is: string;
  way: Way;
  wide?: 2 | 3 | 4;
  says: string;
  why: string;
  /** What the thing must hold for this to make sense. */
  needs: 'list' | 'words' | 'picture' | 'pictures';
  card: Partial<Card>;
};

/** Ways of showing the same thing with nothing but our own plain means. */
const PLAIN: readonly Plain[] = [
  {
    is: 'own/list',
    way: 'list',
    needs: 'list',
    says: 'One quiet line for each',
    why: 'Read from top to bottom, like a timetable.',
    card: { made: ['text'] },
  },
  {
    is: 'own/list',
    way: 'full',
    needs: 'list',
    says: 'One at a time, screen high',
    why: 'Nobody can skip one.',
    card: { kind: 'sign or title', loud: 80, made: ['sign or board'] },
  },
  {
    is: 'own/pictures',
    way: 'strip',
    needs: 'pictures',
    says: 'A strip that runs past',
    why: 'People meet them one after the other.',
    card: { kind: 'picture', made: ['photograph'], loud: 60 },
  },
  {
    is: 'own/pictures',
    way: 'grid',
    wide: 3,
    needs: 'pictures',
    says: 'All of them, close together',
    why: 'How many there are is part of what it says.',
    card: { kind: 'wall or shelf', made: ['wall'], full: 90 },
  },
  {
    is: 'own/title',
    way: 'full',
    needs: 'words',
    says: 'The words, as large as a poster',
    why: 'Said once, so loud that it needs nothing else.',
    card: { kind: 'sign or title', loud: 90, made: ['sign or board'] },
  },
  {
    is: 'own/words',
    way: 'one',
    needs: 'words',
    says: 'Small and quiet, with room around',
    why: 'What is said softly gets read closely.',
    card: { kind: 'words', loud: 5, full: 10, made: ['text'] },
  },
  {
    is: 'own/picture',
    way: 'full',
    needs: 'picture',
    says: 'From edge to edge',
    why: 'As if one stood in front of it.',
    card: { kind: 'background', loud: 70, full: 60, made: ['photograph'] },
  },
  {
    is: 'own/picture',
    way: 'side',
    wide: 2,
    needs: 'picture',
    says: 'Beside the words that belong to it',
    why: 'Both are read together then.',
    card: { kind: 'picture', loud: 30, made: ['photograph', 'text'] },
  },
];

/** One of the page's lists, as our own plain things hold it. */
function plainFill(is: string, list: ListLike): Json {
  const from = { $from: `lists/${list.id}`, as: 'own' };
  return is === 'own/pictures' ? { pictures: from } : { title: list.name, items: from };
}

function holdsWhat(fill: Json, page: PageLike): Set<Plain['needs']> {
  const holds = new Set<Plain['needs']>();
  const text = JSON.stringify(fill);
  const lists = poursIn(fill)
    .map((id) => page.lists.find((list) => list.id === id.split('/')[0]))
    .filter((list) => list !== undefined);
  if (lists.length > 0) holds.add('list');
  if (lists.some((list) => list.items.filter((item) => item.picture).length >= 3))
    holds.add('pictures');
  if (/"f_[a-z0-9]{8,}/.test(text)) holds.add('picture');
  if ((text.match(/"f_[a-z0-9]{8,}/g)?.length ?? 0) >= 3) holds.add('pictures');
  if (lists.length === 0 && /[\p{L}]{2,}\s?[\p{L}]*/u.test(text.replace(/"[a-z$]+":/g, '')))
    holds.add('words');
  return holds;
}

/**
 * Four varied concepts for one thing: four different ideas of what it could be, never four shades of
 * one. They differ in what they are, what they're made of and how they feel, and one of them comes from
 * far away: the same job, done as it is done in another part of life.
 */
export function concepts(
  thingId: string,
  page: PageLike,
  more: {
    shelf?: ShelfLike;
    seed?: string;
    shown?: readonly string[];
    n?: number;
    learnt?: Learnt;
  } = {},
): Concept[] {
  const thing = page.things.find((one) => one.id === thingId);
  if (!thing) return [];
  const seen = see(page, more.shelf);
  const now = cardOfThing(thing, more.shelf);
  const holds = holdsWhat(thing.fill, page);
  const list = page.lists.find((one) => poursIn(thing.fill).includes(one.id));
  const shown = new Set(more.shown);
  const next = chance(more.seed ?? `${thing.id}|${thing.is}|${shown.size}`);

  type Able = Omit<Concept, 'far'> & { card: Card };
  const able: Able[] = [];
  const at = `things/${thing.id}`;
  const band = page.bands.find((one) => one.id === thing.band);
  const alone = page.things.filter((one) => one.band === thing.band).length === 1;
  for (const [i, plain] of PLAIN.entries()) {
    if (!holds.has(plain.needs)) continue;
    if (plain.is === thing.is && plain.way === band?.way) continue;
    const ops: Op[] = [];
    if (plain.is !== thing.is) {
      ops.push({ do: 'set', at: `${at}/is`, to: plain.is }, { do: 'set', at: `${at}/ver`, to: 1 });
      if (list) ops.push({ do: 'set', at: `${at}/fill`, to: plainFill(plain.is, list) });
    }
    if (alone && band) {
      ops.push({ do: 'set', at: `bands/${band.id}/way`, to: plain.way });
      if (plain.wide) ops.push({ do: 'set', at: `bands/${band.id}/wide`, to: plain.wide });
    } else if (plain.is === thing.is) {
      continue;
    }
    const id = `plain-${i}`;
    if (shown.has(id)) continue;
    const card = { ...now, ...plain.card, id };
    able.push({
      id,
      says: plain.says,
      why: plain.why,
      verb: 'band',
      is: plain.is,
      kind: card.kind,
      ops,
      card,
    });
  }
  for (const record of more.shelf?.cards ?? []) {
    if (record.waits || record.key === thing.is || shown.has(record.key)) continue;
    const card =
      cardFor(record.key) ??
      cardOfThing({ ...thing, is: record.key, ver: record.version }, more.shelf);
    if (!card.job.some((job) => now.job.includes(job))) continue;
    const recipe = list && recipeFor(record, list, more.shelf);
    if (list && !recipe) continue;
    able.push({
      id: record.key,
      says: record.name ?? 'Another piece',
      why: record.says ?? '',
      verb: 'swap',
      is: record.key,
      kind: card.kind,
      card,
      ops: [
        { do: 'set', at: `${at}/is`, to: record.key },
        { do: 'set', at: `${at}/ver`, to: record.version },
        {
          do: 'set',
          at: `${at}/fill`,
          to: list && recipe ? pointer(list, recipe) : {},
        },
        { do: 'set', at: `${at}/look`, to: {} },
      ],
    });
  }

  const n = more.n ?? 4;
  const life = seen.card;
  const isFar = (card: Card) => card.goes.length > 0 && stepsApart(card, life) >= 2;
  // What people swap this kind of thing for comes up more often, never alone.
  const lifts = new Map<Kind, number>();
  for (const way of more.learnt?.ways ?? []) {
    const [verb, from, to] = way;
    if (verb !== 'swap' || from !== now.kind || more.learnt?.struck.includes(wayId(way))) continue;
    lifts.set(to as Kind, Math.max(1, more.learnt?.dose[wayId(way)] ?? 1));
  }
  const chosen: Able[] = [];
  while (chosen.length < n) {
    const wantsFar = chosen.length === n - 1 && !chosen.some((one) => isFar(one.card));
    const one = draw(
      able.filter((a) => !chosen.includes(a)),
      ({ card, kind }) => {
        const unlike = Math.min(apart(now, card), ...chosen.map((c) => apart(c.card, card)));
        const sameKind = chosen.some((c) => c.kind === kind) ? 0.02 : 1;
        const steps = card.goes.length ? stepsApart(card, life) : 1;
        const near = wantsFar ? (isFar(card) ? 1 : 0.01) : 3 ** -Math.min(3, steps);
        return (0.05 + unlike) ** 3 * sameKind * near * (lifts.get(kind) ?? 1);
      },
      next,
    );
    if (!one) break;
    chosen.push(one);
  }
  return chosen.map(({ card, ...concept }) => ({ ...concept, far: isFar(card) }));
}
