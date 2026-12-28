import {
  type Answers,
  fit as check,
  type ElementRecord,
  type Facets,
  type Json,
  newId,
  type Op,
  type Page,
  pathOf,
  type Records,
  type Step,
  type Thing,
  words,
} from '@hrizzup/page';

export type { Answers, Facets } from '@hrizzup/page';

/** What a thing, a look, a whole page or a found picture is. Descriptions, never marks. */
export type Card = {
  id: string;
  sort: 'element' | 'core' | 'look' | 'page' | 'find' | 'remix';
  job: string[];
  mood: string[];
  goes: string[];
  made: string[];
  loud: number;
  full: number;
  dark: number;
  warm: number;
  moves: number;
  straight: number;
  colours: string[];
  takes: string[];
  gives: string[];
  opens: string[];
  from?: string;
  how: { [side: string]: 'measured' | 'inherited' | 'written' | 'said' };
};

/** What one page's owner likes, seen and crossed out by them. It stays with the page. */
export type Taste = { likes: Facets; no: Facets; told: { line: string; from: string }[] };

/** One possible next change, ready to put on. `why` speaks of the page, never of what others do. */
export type Idea = { id: string; ops: Op[]; says: string; why: string; ask?: string };

/** One of four quite different things something could be. */
export type Concept = { ops: Op[]; says: string };

/** The pixels of a still, as a canvas gives them. */
export type Still = { wide: number; tall: number; data: Uint8ClampedArray };

const NOTHING: Records = { get: () => undefined };

/** Which elements suit what somebody told us, with a plain reason for each. */
export function pick(
  answers: Answers,
  shelf: { all: readonly ElementRecord[] },
): { is: string; ver: number; why: string }[] {
  return shelf.all
    .filter((one) => !one.waits)
    .slice(0, 6)
    .map((one) => ({ is: one.key, ver: one.version, why: `${one.name} for ${answers.name}` }));
}

/** Whether a page fits what somebody told us, and what on it is broken. There is no score for beauty. */
export function fits(
  page: Page,
  _answers: Answers,
  shelf: Records = NOTHING,
): { fits: boolean; broken: string[] } {
  const broken = check(page, shelf)
    .filter((one) => one.stop || one.code === 'empty')
    .map((one) => one.says);
  return { fits: broken.length === 0, broken };
}

/** The next ideas for a page. */
export function suggest(page: Page, _taste: Taste | null, n: number): Idea[] {
  const ideas: Idea[] = [];
  if (page.line === '') {
    ideas.push({
      id: 'line',
      ops: [],
      says: 'Say in one line what you do',
      why: 'Your name is here, but nothing says what you do.',
      ask: 'What do you do, in one line?',
    });
  }
  const band = page.bands.at(-1);
  if (band && !page.things.some((thing) => thing.is === 'own/facts')) {
    ideas.push({
      id: 'facts',
      ops: [{ do: 'add', in: 'things', one: own(band.id, 'own/facts', {}) }],
      says: 'Show when and where people find you',
      why: 'Nobody can see yet when you are there.',
    });
  }
  return ideas.slice(0, n);
}

const own = (band: string, is: string, fill: Json): { id: string } & { [key: string]: Json } => ({
  id: newId('thing'),
  band,
  is,
  ver: 1,
  fill,
  look: {},
});

/** Four different concepts for a thing, or for the whole page (null). They differ in what they are, not in colour. */
export function concepts(thing: Thing | null, page: Page): Concept[] {
  const bandOf = thing?.band ?? page.bands[0]?.id;
  if (bandOf === undefined) return [];
  return (['full', 'side', 'strip', 'list'] as const).map((way) => ({
    ops: [{ do: 'set', at: pathOf('bands', bandOf, 'way'), to: way }],
    says: {
      full: 'One thing fills it',
      side: 'Side by side',
      strip: 'A strip to swipe',
      list: 'A quiet list',
    }[way],
  }));
}

/** What stands first. */
export function order<T>(list: readonly T[], _page?: Page): T[] {
  return [...list];
}

/** What goes well with a card, nearest first. */
export function near(card: Card, among: readonly Card[], n = 6): Card[] {
  const shared = (one: Card) =>
    one.job.filter((word) => card.job.includes(word)).length +
    one.mood.filter((word) => card.mood.includes(word)).length;
  return among
    .filter((one) => one.id !== card.id)
    .sort((a, b) => shared(b) - shared(a))
    .slice(0, n);
}

/** The card of an element, from its record. */
export function card(record: ElementRecord): Card {
  return {
    id: `${record.key}@${record.version}`,
    sort: record.key.startsWith('core/') ? 'core' : 'element',
    job: record.job ?? [],
    mood: record.mood ?? [],
    goes: record.goes ?? [],
    made: record.kind ? [record.kind] : [],
    loud: record.loud ?? 50,
    full: 50,
    dark: 50,
    warm: 50,
    moves: 50,
    straight: 50,
    colours: record.colour ?? [],
    takes: Object.keys(record.recipes ?? {}),
    gives: [],
    opens: [],
    how: { loud: 'written' },
  };
}

/** The card of something new: what it inherits from what it was made of, and what changed. */
export function sort(
  thing: Pick<Thing, 'id' | 'is' | 'ver'>,
  parent: Card | null,
  _steps: readonly Step[],
  _still: Still | null,
): Card {
  const from =
    parent ??
    card({
      key: thing.is,
      version: thing.ver,
      plug: 1,
      name: '',
      says: '',
      remix: 'all',
      fill: {},
      look: {},
    });
  return {
    ...from,
    id: thing.id,
    sort: 'remix',
    from: from.id,
    how: { ...from.how, job: 'inherited' },
  };
}

/** What a person's own AI should know about a page, in short. */
export function brief(page: Page): string {
  return words(page)
    .map((one) => one.says)
    .join('\n');
}
