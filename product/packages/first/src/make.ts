import {
  type Answers,
  type Band,
  type ElementRecord,
  emptyPage,
  type Files,
  fit,
  type Json,
  type Look,
  type Page,
  type Thing,
} from '@hrizzup/page';
import type { Card } from '@hrizzup/shelf';
import { type Chance, chanceOf } from './chance.ts';
import { dressed } from './dress.ts';
import { able, type Chosen, filled, fillers, showsLarge } from './elements.ts';
import { LOOKS, painted, type WrittenLook } from './looks.ts';
import { ground, type Making, PARTS, type Part, type PartName } from './parts.ts';
import { EDGE, faults, flows, quiet, wrong } from './rules.ts';
import { SHAPES, type Shape } from './shapes.ts';
import { type Stuff, stuffOf } from './stuff.ts';

/**
 * First pages from somebody's answers, by plain code: a shape, a look and what is there, laid together by the rules of `rules.ts`.
 * No model is asked, and nothing stands on a page that the person didn't say or show, but for the few plain names of a list. The same
 * answers and the same round give the same pages.
 */

export type Made = {
  page: Page;
  why: string;
  shape: string;
  look: string;
  /** What is still wrong with it, by the rules. Empty on nearly every page. */
  faults: string[];
};

type Plan = { shape: Shape; look: WrittenLook; colours: Look['colours'] };

const TRIES = 40;

/** Three plans that differ in shape, in opening, in the side of their colours and in typeface. No look comes back while there is a new one. */
function plans(stuff: Stuff, person: string, round: number): Plan[] {
  const chance = chanceOf(`${person}|plans`);
  const gift = Boolean(stuff.answers.gift && (stuff.words || stuff.answers.gift.words));
  const shapes = chance.mixed(
    SHAPES.filter((one) => Boolean(one.gift) === gift && (one.needs?.(stuff) ?? true)),
  );
  const looks = chance.mixed(LOOKS);
  const sides = sidesFor(stuff, chance);
  const paint = stuff.photos.map(painted).find((one) => one !== null) ?? null;
  const gone = new Set<string>();
  let three: Plan[] = [];
  for (let at = 0; at <= round; at++) {
    three = [];
    if (gone.size + 6 > looks.length) gone.clear();
    for (let i = 0; i < 3; i++) {
      const shape = shapeFor(shapes, at * 3 + i, three);
      // one of the three wears the colours of their own photograph
      const own = paint && i === (at + 1) % 3 ? paint : null;
      const side = own?.side ?? sides[(at + i) % sides.length];
      const right = looks.filter(
        (one) =>
          !three.some((other) => other.look.text === one.text) &&
          !(made(one) && (three.some((other) => made(other.look)) || !takesLetters(stuff))),
      );
      const unseen = right.filter((one) => !gone.has(one.id));
      const free = unseen.length > 0 ? unseen : right;
      const fresh = free.filter((one) => !three.some((other) => other.look.side === one.side));
      const look = (free.find((one) => one.side === side) ?? fresh[0] ?? free[0]) as WrittenLook;
      gone.add(look.id);
      three.push({ shape, look, colours: own ? own.colours : look.colours });
    }
  }
  return three;
}

const made = (look: WrittenLook) => look.letters.way !== 'plain';
/** Letters that are made of something are for a short name. */
const takesLetters = (stuff: Stuff) =>
  !stuff.grave &&
  stuff.answers.name.length <= 16 &&
  /^[\p{Script=Latin}\d\s.’'&-]+$/u.test(stuff.answers.name);

function shapeFor(shapes: readonly Shape[], at: number, three: readonly Plan[]): Shape {
  for (let more = 0; more < shapes.length; more++) {
    const shape = shapes[(at + more) % shapes.length] as Shape;
    if (three.some((one) => one.shape === shape || one.shape.opens[0] === shape.opens[0])) continue;
    return shape;
  }
  return shapes[at % shapes.length] as Shape;
}

function sidesFor({ answers: { told }, grave }: Stuff, chance: Chance): WrittenLook['side'][] {
  const sides = chance.mixed<WrittenLook['side']>(['pale', 'strong', 'dark']);
  if (grave) return sides.map((one) => (one === 'strong' ? 'pale' : one));
  if (told.dark === undefined) return sides;
  if (told.dark >= 70) return sides.map((one) => (one === 'pale' ? 'dark' : one));
  return told.dark <= 25 ? sides.map((one) => (one === 'dark' ? 'strong' : one)) : sides;
}

/** How many living things a page wants: the more there is to fill them with, the more; one when it is meant to be lean. */
function leastFor({ lean }: Shape, stuff: Stuff, able: number): number {
  return Math.min(lean ? 1 : ([1, 2, 2, 3][fillers(stuff)] ?? 3), able);
}

/** One go at a page: the shape's places filled one after another with what is there. */
function lay(
  { shape, look }: Plan,
  stuff: Stuff,
  cards: readonly Card[],
  not: ReadonlySet<string>,
  chance: Chance,
): Making {
  const may = able(
    stuff,
    cards.filter((card) => !not.has(card.key)),
  );
  const m: Making = {
    stuff,
    made: made(look),
    lean: Boolean(shape.lean),
    able: may,
    least: leastFor(shape, stuff, may),
    kept: stuff.loves.length > 1 && chance.next() < 0.65,
    chance,
    cards,
    not,
    chosen: [],
    left: {
      photos: [...stuff.photos],
      words: stuff.words ? 'all' : null,
      loves: stuff.loves.length > 0,
      named: true,
      line: Boolean(stuff.line),
      link: Boolean(stuff.link),
      city: Boolean(stuff.city),
    },
    parts: [],
  };
  put(m, [...chance.mixed(shape.opens), 'name.huge']);
  for (const place of shape.goes) put(m, chance.next() < 0.7 ? place : chance.mixed(place));
  m.kept = false;
  mend(m);
  breathe(m);
  tint(m);
  return m;
}

/** One place with much air around it, on a page where nothing asked for that: the quietest one below the opening. */
function breathe({ parts }: Making): void {
  if (parts.some(quiet)) return;
  const [calmest] = parts
    .slice(1, -1)
    .filter((one) => !one.scene && one.weight <= 2)
    .sort((a, b) => a.weight - b.weight);
  if (calmest) calmest.band = { ...calmest.band, air: 'far' };
}

/** One part alone is a whole window; and where nothing goes from edge to edge, the calm part nearest the end gets a colour of its own from one side to the other. */
function tint(m: Making): void {
  const alone = m.parts.length === 1;
  if (!alone && !faults(m).includes(EDGE)) return;
  for (let at = m.parts.length - 1; at >= 0; at--) {
    const part = m.parts[at] as Part;
    if (part.scene || part.bits.some((bit) => bit.chosen && showsLarge(bit.chosen.card))) continue;
    const on = m.chance.one<'second' | 'accent' | 'ink'>(['second', 'accent', 'ink']) ?? 'second';
    const way = alone ? 'full' : part.band.way;
    // a name that has the window to itself is as large as it goes
    const bits = alone
      ? part.bits.map((bit) => (bit.is === 'own/title' ? { ...bit, look: { size: 'huge' } } : bit))
      : part.bits;
    m.parts[at] = { ...part, band: { ...part.band, ...ground(on), way }, bits };
    return;
  }
}

/** Puts the first of these parts that can be made and fits there into the page, at its end or in front of the part `at`. */
function put(m: Making, names: readonly PartName[], at = m.parts.length): boolean {
  for (const name of names) {
    const was = { left: { ...m.left, photos: [...m.left.photos] }, chosen: [...m.chosen] };
    const part: Part | null = PARTS[name](m);
    if (part) {
      const parts = [...m.parts.slice(0, at), part, ...m.parts.slice(at)];
      if (flows(parts)) {
        m.parts = parts;
        return true;
      }
    }
    m.left = was.left;
    m.chosen = was.chosen;
  }
  return false;
}

/** What is wrong with a page and can be put right by one more part gets it, wherever it fits between the opening and the way on. */
function mend(m: Making): void {
  for (let more = 0; more < 5; more++) {
    const last = m.parts.at(-1)?.name.startsWith('end.') ? 1 : 0;
    const places = m.chance.mixed(m.parts.slice(last).map((_, at) => at + 1));
    const better = wrong(m).some((rule) =>
      places
        .filter((at) => !rule.early || at <= 2)
        .some((at) => rule.mend && put(m, m.chance.mixed(rule.mend), at)),
    );
    if (!better) return;
  }
}

/** The go with the fewest faults, and the first without any. */
function best(
  plan: Plan,
  stuff: Stuff,
  cards: readonly Card[],
  not: ReadonlySet<string>,
  seed: string,
): Making {
  let found: { m: Making; count: number } | null = null;
  for (let at = 0; at < TRIES; at++) {
    const m = lay(plan, stuff, cards, not, chanceOf(`${seed}|${at}`));
    const count = faults(m).length;
    if (!found || count < found.count) found = { m, count };
    if (count === 0) break;
  }
  return (found as { m: Making }).m;
}

/** The page itself, its elements still without what goes into them. */
function pageOf(
  m: Making,
  { look, colours }: Plan,
  chance: Chance,
): { page: Page; of: Map<string, Chosen> } {
  const { answers, loves, line, link, city, called } = m.stuff;
  const page = emptyPage(answers.kind, answers.name);
  page.line = line.slice(0, 200);
  page.facts = {
    ...(answers.for.length > 0 ? { for: [...answers.for] } : {}),
    ...(loves.length > 0 ? { loves: [...loves] } : {}),
    ...(city ? { place: { words: city, city } } : {}),
    ...(link ? { links: [{ id: `i_${chance.letters(8)}`, ...link }] } : {}),
  };
  if (loves.length > 0) {
    const items = loves.map((name) => ({ id: `i_${chance.letters(8)}`, name }));
    page.lists = [{ id: 'l_loves', name: called, items }];
  }
  const { ground, light, text, letters, hand, tie, dials } = { ...page.look, ...look };
  page.look = { ground, colours, light, letters, hand, text, tie, dials };
  if (answers.gift) page.gift = answers.gift;
  const of = new Map<string, Chosen>();
  for (const part of m.parts) {
    const band: Band = { id: `b_${chance.letters(8)}`, room: '', ...part.band };
    page.bands.push(band);
    for (const { is, fill, look: how = {}, span, tie: held, chosen } of part.bits) {
      const thing: Thing = {
        id: `t_${chance.letters(8)}`,
        band: band.id,
        is,
        ver: chosen?.card.version ?? 1,
        fill: fill as Json,
        look: how as Json,
        ...(span ? { span } : {}),
        ...(held ? { tie: held } : {}),
      };
      page.things.push(thing);
      if (chosen) of.set(thing.id, chosen);
    }
  }
  return { page, of };
}

const turned = <T>(some: readonly T[], by: number): T[] =>
  some.map((_, at) => some[(at + by) % some.length] as T);

export type Shelf = {
  cards: readonly Card[];
  load(key: string, version: number): Promise<ElementRecord | null>;
};

/** One page after another, each as soon as it is there. */
export async function* pagesFor(
  answers: Answers,
  files: Files,
  round: number,
  shelf: Shelf,
): AsyncGenerator<Made, void> {
  const all = stuffOf(answers, files);
  const person = JSON.stringify([answers.name, answers.loves, answers.words, answers.files]);
  const not = new Set<string>();
  for (const [at, plan] of plans(all, person, round).entries()) {
    // each of the three begins with another of their photographs
    const stuff = { ...all, photos: turned(all.photos, round * 3 + at) };
    const seed = `${person}|${round}|${at}`;
    const m = best(plan, stuff, shelf.cards, not, seed);
    const chance = chanceOf(`${seed}|ids`);
    const { page, of } = pageOf(m, plan, chance);
    const records = new Map<string, ElementRecord>();
    await Promise.all(
      [...of.values()].map(async ({ card: { key, version } }) => {
        const record = await shelf.load(key, version);
        if (record) records.set(`${key}@${version}`, record);
      }),
    );
    // Filled one after another once all are here: whichever comes first, the same answers make the same page.
    for (const thing of page.things) {
      const chosen = of.get(thing.id);
      const record = chosen && records.get(`${chosen.card.key}@${chosen.card.version}`);
      if (!record) continue;
      // The line that says who they are stands once: on the first sign that has room for it, if no title said it.
      const said = m.left.line && (Boolean(answers.line?.trim()) || m.left.loves);
      thing.fill = filled(chosen, record, page, chance, said) as Json;
      if (said && JSON.stringify(thing.fill).includes('"line"')) m.left.line = false;
      thing.look = dressed(record.key, page.look, chance) as Json;
    }
    for (const { card } of of.values()) not.add(card.key);
    const known = { get: (is: string, ver: number) => records.get(`${is}@${ver}`) };
    // Whatever stops a page never reaches anybody: the thing it names goes.
    const stopped = fit(page, known).filter((one) => one.stop && one.id);
    if (stopped.length > 0) {
      page.things = page.things.filter((one) => !stopped.some(({ id }) => id === one.id));
      page.bands = page.bands.filter(({ id }) => page.things.some((one) => one.band === id));
    }
    yield {
      page,
      why: whyOf(plan, m),
      shape: plan.shape.id,
      look: plan.look.id,
      faults: [...faults(m), ...stopped.map((one) => `Taken off: ${JSON.stringify(one)}`)],
    };
  }
}

const OPENED: { readonly [name: string]: string } = {
  'name.photo': 'It opens with your photograph.',
  'name.beside': 'Your photograph stands beside your name.',
  'name.album': 'Your photograph stands beside what you love.',
  'name.under': 'It opens with your photographs.',
  'name.sentence': 'It opens with what you wrote.',
  'name.index': 'It opens with what you love.',
};

const HOLDS: { readonly [source: string]: string } = {
  loves: 'what you told us you love',
  photos: 'your photographs',
  words: 'what you wrote',
};

/** Why this page is as it is, in what the person said and showed. */
function whyOf({ shape, look, colours }: Plan, m: Making): string {
  const [first] = m.parts;
  const held = m.chosen.find((one) => one.source !== 'open');
  return [
    `${shape.says}.`,
    first ? OPENED[first.name] : undefined,
    colours === look.colours
      ? `It looks like ${look.like}.`
      : 'Its colours come from your photograph.',
    held ? `“${held.card.name}” holds ${HOLDS[held.source]}.` : undefined,
  ]
    .filter(Boolean)
    .join(' ');
}
