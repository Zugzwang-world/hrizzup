import { toldLife } from './card.ts';
import { hash } from './chance.ts';
import type { Json, Way } from './page.ts';
import type { Act, Form, Learnt, Need, Pattern } from './pattern.ts';
import type { Trait } from './see.ts';
import type { Ask } from './types.ts';
import { GOES, type Goes, KINDS, type Kind, LISTED, type Listed, type Word } from './words.ts';

/**
 * What people taught the brain, as it is kept and as it is offered. A learnt way is five fixed words, no
 * more; every sentence it becomes is ours and stands in this file.
 */
export type WayVerb = 'beside' | 'first' | 'band' | 'pour' | 'swap';
export type LearntWay = readonly [
  verb: WayVerb,
  /** What was put there. For `pour` what the list is, for `swap` the kind it was before. */
  a: Word,
  /** What it was put next to, or into; how its part of the page lies; nothing for `first`. */
  b: Word | Way | '',
  /** One of the things came from another part of life than the page. */
  far: 0 | 1,
  /** The parts of life where people do it. */
  home: readonly Goes[],
];

/** How a part of the page lies, as an idea says it. Its names are every way a part can lie. */
const LIES: Readonly<Record<Way, string>> = {
  one: 'a plain column',
  side: 'a row',
  grid: 'a grid',
  strip: 'a strip',
  list: 'a plain list',
  full: 'one full screen',
  free: 'a loose sheet',
};
export const WAYS = Object.keys(LIES) as Way[];
export const liesAs = (way: Way): string => LIES[way];

/** One table of names, so that every sentence about something learnt is a sentence we wrote. */
const NOUNS: Readonly<Record<Kind, string>> = {
  object: 'an object',
  paper: 'something on paper',
  'box or drawer': 'a box',
  'machine or screen': 'a machine',
  player: 'a player',
  'sign or title': 'a sign',
  'wall or shelf': 'a shelf',
  room: 'a room',
  map: 'a map',
  'toy or game': 'a game',
  'clock or counter': 'a clock',
  'pet or companion': 'a pet',
  'whole page': 'a whole page',
  background: 'a background',
  words: 'a few words',
  picture: 'a picture',
  list: 'a list',
  link: 'a link',
  people: 'the people you met',
};
const FULL_OF: Readonly<Record<Listed, string>> = {
  dated: 'days',
  priced: 'prices',
  counted: 'numbers',
  sounding: 'sounds',
  pictured: 'pictures',
  linked: 'links',
  noted: 'notes',
  plain: 'names',
};

const isKind = (word: unknown): word is Kind => (KINDS as readonly unknown[]).includes(word);
const isListed = (word: unknown): word is Listed => (LISTED as readonly unknown[]).includes(word);
const isWay = (word: unknown): word is Way => (WAYS as readonly unknown[]).includes(word);
const isWord = (word: unknown): word is Word => isKind(word) || isListed(word);

/** A strike on a learnt way holds for good, because its name is made from what it is. */
export function wayId([verb, a, b, far]: LearntWay): string {
  return `${verb}-${hash(`${verb}|${a}|${b}|${far}`).toString(16).padStart(8, '0')}`;
}

const a = (as: string, word: Word, ...is: (Trait | false)[]): Need => {
  const traits = is.filter((one) => one !== false);
  return { a: 'thing', as, word: [word], ...(traits.length ? { is: traits } : {}) };
};
const row = (of: string): Act => ({ act: 'way', of, way: 'side', wide: 2 });
/** One of the page's lists as our own plain list shows it. */
const listed = (list: string): Json => ({
  title: `{${list}*}`,
  items: { $from: `lists/{${list}#}`, as: 'own' },
});

/** What only the person can bring: what we put on the page for it, and what we ask. */
const ASKED: Readonly<
  Record<string, [is: string, fill: Json, takes?: Ask['takes'], ask?: string]>
> = {
  words: ['words', { text: '{value}' }, 'words', 'What would you say about it, in a few words?'],
  picture: [
    'picture',
    { picture: '{value}' },
    'picture',
    'Which of your pictures belongs with it?',
  ],
  link: [
    'link',
    { to: '{value}', says: 'Have a look' },
    'link',
    'Where could one go on from here? Paste an address.',
  ],
  plain: ['list', listed('made'), 'list', 'What goes with it? A few things, one on each line.'],
  people: ['met', {}],
};

/** Puts something the page doesn't have beside `of`: something of the person's own, or a piece of the shelf. */
function bring(word: Word, of: string, isFar: boolean): Pick<Form, 'do' | 'asks'> | null {
  const where = { at: 'with', of } as const;
  const own = ASKED[word];
  if (own && !isFar) {
    const [is, fill, takes, ask] = own;
    const made: Act[] =
      takes === 'list' ? [{ act: 'list', called: 'What goes with it', as: 'made' }] : [];
    return {
      do: [...made, { act: 'add', is: `own/${is}`, fill, where }, row(of)],
      ...(takes && ask ? { asks: { ask, takes, tells: 'what belongs together for you' } } : {}),
    };
  }
  // No answer makes a list with days or prices, and `list` alone stands for the page's facts.
  if (own || word === 'list' || !isKind(word)) return null;
  const wants = { kind: [word] };
  return { do: [{ act: 'piece', wants, where, ...(isFar ? { far: true } : {}) }, row(of)] };
}

/** Two things side by side: both are there, or one is and the other lies in a drawer or is still to come. */
function beside(x: Word, y: Word, far: boolean): Form[] {
  const why = (of: string) => `Nothing lies beside {${of}} yet.`;
  const together: Form[] = [
    [a('one', x, 'alone', far && 'far'), a('other', y)],
    [a('one', y, 'alone', far && 'far'), a('other', x)],
    ...(far ? [[a('one', x, 'alone'), a('other', y, 'far')]] : []),
    ...(far ? [[a('one', y, 'alone'), a('other', x, 'far')]] : []),
  ].map((when) => ({
    when,
    do: [{ act: 'next', of: 'other', to: 'one' }],
    says: 'Put {other} next to {one}.',
    why: why('one'),
    done: 'Put {other} next to {one}',
  }));
  // The names tell the forms apart when the idea is carried out: which side, and which of the two is far.
  const alone = (of: string, here: Word, missing: Word): Form[] => {
    const none: Need[] = [{ a: 'thing', word: [missing], none: true }];
    // Only a person meets people.
    if (missing === 'people') none.push({ a: 'page', is: ['person'] });
    const forms: Form[] = [];
    if (isListed(missing)) {
      forms.push({
        when: [a(of, here, 'alone', far && 'far'), { a: 'list', word: [missing], is: ['unseen'] }],
        do: [
          { act: 'add', is: 'own/list', fill: listed('list'), where: { at: 'with', of } },
          row(of),
        ],
        says: `Put “{list}” next to {${of}}.`,
        why: `Nobody can see “{list}” yet, and nothing lies beside {${of}}.`,
        done: `Put {list} next to {${of}}`,
      });
    }
    // A far way needs one thing from far away: what stands there already, or what comes.
    for (const comes of far ? [false, true] : [false]) {
      const stands = comes ? `${of}far` : of;
      const how = bring(missing, stands, comes);
      if (!how) continue;
      const noun = isKind(missing) ? NOUNS[missing] : 'a short list';
      forms.push({
        when: [a(stands, here, 'alone', far && !comes && 'far'), ...none],
        ...how,
        says: `Give {${stands}} company: ${noun}${ASKED[missing] ? '' : ', {piece}'}.`,
        why: why(stands),
        done: `Gave {${stands}} company`,
      });
    }
    return forms;
  };
  return [...together, ...alone('a', x, y), ...alone('b', y, x)];
}

/** A list poured into something of a kind it isn't in yet. */
function pour(list: Listed, kind: Kind, far: boolean): Form | null {
  const says = (into: string) => ({
    says: `Pour “{list}” into ${into}.`,
    why: `“{list}” is full of ${FULL_OF[list]}.`,
    done: `Poured {list} into ${NOUNS[kind]}`,
  });
  const when = (is: Trait): Need[] => [{ a: 'list', word: [list], is: [is] }];
  const where = { at: 'after', of: 'list' } as const;
  if (kind === 'list' && !far) {
    const act: Act = { act: 'add', is: 'own/list', fill: listed('list'), where: { at: 'end' } };
    return {
      when: when('unseen'),
      do: [act],
      ...says('a plain list'),
      says: 'Show “{list}” as a plain list.',
    };
  }
  if (kind === 'picture' && list === 'pictured' && !far) {
    const fill = { pictures: { $from: 'lists/{list#}', as: 'own' } };
    const act: Act = { act: 'add', is: 'own/pictures', fill, where: { at: 'end' } };
    return { when: when('unseen'), do: [act], ...says('a wall of pictures') };
  }
  if (['list', 'picture', 'words', 'link', 'people'].includes(kind)) return null;
  return {
    when: when('loose'),
    do: [
      { act: 'piece', wants: { kind: [kind] }, pour: 'list', where, ...(far ? { far: true } : {}) },
    ],
    ...says(`${NOUNS[kind]}: {piece}`),
  };
}

function formsOf([verb, x, y, far]: LearntWay): Form[] {
  // A whole page or its background is nothing one moves about.
  if ([x, y].some((word) => word === 'whole page' || word === 'background')) return [];
  if (verb === 'beside' && isWord(y)) return beside(x, y, far === 1);
  if (verb === 'pour' && isListed(x) && isKind(y)) {
    const form = pour(x, y, far === 1);
    return form ? [form] : [];
  }
  if (verb === 'first') {
    const when: Need[] = [
      { ...a('one', x, 'front', far === 1 && 'far'), not: ['first'] },
      { a: 'thing', as: 'now', is: ['first'] },
    ];
    return [
      {
        when,
        do: [{ act: 'up', of: 'one', to: 'top' }],
        says: 'Let {one} open the page.',
        why: 'Now the page opens with {now}.',
        done: 'Let {one} open the page',
      },
    ];
  }
  // Loose things need places of their own, which nobody can guess.
  if (verb === 'band' && isWay(y) && y !== 'free') {
    // Several things in a row are a row; one thing alone is none, unless it is a list.
    const isMany = !isListed(x) && ['side', 'grid', 'strip', 'list'].includes(y);
    return [
      {
        when: [{ ...a('one', x, isMany && 'together'), not: [y === 'list' ? 'plain' : y] }],
        do: [isMany ? { act: 'way', of: 'one', way: y } : { act: 'own', of: 'one', way: y }],
        says: `Show {one} as ${LIES[y]}.`,
        why: 'That part of the page is {onelies} now.',
        done: `Showed {one} as ${LIES[y]}`,
      },
    ];
  }
  return [];
}

/** A learnt way as an idea. Null for the few that never are one: `swap` only lifts a kind in `concepts`. */
export function toPattern(way: LearntWay): Pattern | null {
  const [first, ...or] = formsOf(way);
  if (!first) return null;
  const [verb, , , far, home] = way;
  return {
    id: wayId(way),
    verb,
    stage: far ? 3 : 2,
    ...first,
    ...(home.length ? { home } : {}),
    ...(far ? { far: true as const } : {}),
    ...(or.length ? { or } : {}),
    rests: [{ source: 3, id: 'people' }],
  };
}

/** How many learnt ways there are at most. */
export const MOST_WAYS = 100;

function readWay(way: unknown): LearntWay | null {
  if (!Array.isArray(way)) return null;
  const [verb, x, y, far, home] = way as unknown[];
  const isRight =
    (verb === 'beside' && isWord(x) && isWord(y) && x !== y) ||
    (verb === 'first' && isWord(x) && y === '') ||
    (verb === 'band' && isWord(x) && isWay(y) && far === 0) ||
    (verb === 'pour' && isListed(x) && isKind(y)) ||
    (verb === 'swap' && isKind(x) && isKind(y) && x !== y && far === 0);
  if (!isRight || (far !== 0 && far !== 1)) return null;
  const lives = Array.isArray(home) ? GOES.filter((word) => home.includes(word)) : [];
  return [verb, x as Word, y as Word, far, toldLife(lives).slice(0, 3)];
}

/**
 * Reads what the store hands out. It holds nothing but fixed words and numbers, and whatever this code
 * doesn't know is left out: a word that is gone, a verb from a newer version, anything somebody put there.
 */
export function readKnowledge(what: unknown): Pick<Learnt, 'ways' | 'dose' | 'reach'> {
  const { ways, dose, reach } = (what ?? {}) as { ways?: unknown; dose?: unknown; reach?: unknown };
  return {
    ways: (Array.isArray(ways) ? ways : [])
      .map(readWay)
      .filter((way) => way !== null)
      .slice(0, MOST_WAYS),
    dose: Object.fromEntries(
      Object.entries((dose ?? {}) as Record<string, unknown>).filter(
        (one): one is [string, number] =>
          /^[a-z0-9-]{2,48}$/.test(one[0]) &&
          typeof one[1] === 'number' &&
          one[1] >= 0 &&
          one[1] <= 3,
      ),
    ),
    reach: reach === 2 ? 2 : 1,
  };
}
