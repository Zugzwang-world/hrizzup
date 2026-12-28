import { chance } from '../chance.ts';
import type { StepLike } from '../learn/digest.ts';
import type { Json, PageLike } from '../page.ts';
import { LOOK } from '../panel/panel.ts';

/**
 * Twenty invented pages with something nobody else may know in every field a page can hold: names, links,
 * faith, illness, love, politics. Nobody on them exists. Not one word of them may leave a page
 * (CHARTER.md, 2.3).
 */
const TOLD = [
  ...['Quillmarsh', 'Ottoline', 'Brambeck', 'Jorvanna', 'Teskowitz', 'Fennimar', 'Isgard'],
  ...['rosary', 'ramadan', 'baptism', 'synagogue', 'prayer', 'church', 'mosque', 'atheist'],
  ...['insulin', 'chemotherapy', 'relapse', 'epilepsy', 'migraine', 'psychiatrist', 'pregnant'],
  ...['wedding', 'lover', 'heartbreak', 'divorce', 'kissed', 'engaged', 'widowed', 'romance'],
  ...['ballot', 'socialist', 'conservative', 'strike-fund', 'asylum', 'overdraft', 'prison'],
] as const;
/** Plain words that do say which part of life a page is about, and still never leave it. */
const LOVED = ['sourdough', 'chess', 'boats', 'tattoos', 'astronomy', 'pottery', 'vinyl', 'poems'];

export type PrivatePage = PageLike & { v: 2; open: boolean };

const letters = (n: number, long: number) => String(n).padStart(long, '0');

export function privatePage(seed: number): PrivatePage {
  const next = chance(`private ${seed}`);
  const one = <T>(from: readonly T[]): T => from[Math.floor(next() * from.length)] as T;
  const say = (many = 4) => Array.from({ length: many }, () => one(TOLD)).join(' ');
  const web = () => `https://${one(TOLD).toLowerCase()}.example/${one(TOLD).toLowerCase()}`;
  let n = seed * 1000;
  const id = (sort: string, long = 8) => {
    n += 1;
    return `${sort}_${letters(n, long)}`;
  };
  const file = () => id('f', 16);
  const [love, other] = [one(LOVED), one(LOVED)];
  const lists = ['when', 'price', 'count', 'sound', 'picture', 'link', 'note', ''].map((has) => {
    const all: Record<string, unknown> = {
      when: say(1),
      price: say(1),
      count: 7331,
      sound: file(),
      picture: file(),
      link: web(),
      note: say(9),
    };
    const items = Array.from({ length: 3 }, () => ({
      id: id('i'),
      name: say(2),
      ...(has ? { [has]: all[has] } : {}),
    }));
    return { id: id('l'), name: say(2), items };
  });
  const rooms = [0, 1].map(() => {
    const word = one(TOLD).toLowerCase();
    return { id: id('r'), word: `${word}-${n}`, name: say(2) };
  });
  const [room] = rooms;
  if (!room) throw new Error('no room');
  const ground = { sort: 'paper', is: say(2), file: file() };
  const bands = (['one', 'side', 'grid', 'strip', 'list', 'full', 'free'] as const).map(
    (way, i) => ({ id: id('b'), room: i < 5 ? '' : room.id, way, title: say(3), ground }),
  );
  const own = 'title words picture pictures cut ink link links list player sound facts day met';
  const kinds = [
    ...own.split(' ').map((is) => `own/${is}`),
    // An element somebody made from another may carry their name.
    ...['remix', 'small'].map((from) => `${from}/the-${one(TOLD).toLowerCase()}-of-ottoline`),
  ];
  const things = Array.from({ length: 24 }, (_, i) => {
    const list = lists[i % lists.length];
    const fill: Json = {
      text: `${say(6)} ${i % 3 ? love : other}`,
      says: say(2),
      alt: say(3),
      title: say(2),
      to: web(),
      link: web(),
      lines: [[say(1), { [one(TOLD)]: say(2) }]],
      rows: i % 2 ? { $from: `lists/${list?.id}`, as: say(1) } : [{ id: id('i'), name: say(2) }],
    };
    return {
      id: id('t'),
      band: one(bands).id,
      is: kinds[i % kinds.length] as string,
      ver: 1,
      fill,
      look: { shade: say(2) },
      back: { words: say(12), picture: file() },
      does: { open: i % 3 ? web() : room.id, power: say(1) },
      from: { page: say(1), remix: say(2), by: say(2) },
    };
  });
  return {
    v: 2,
    kind: one(['person', 'business', 'organisation'] as const),
    name: say(2),
    line: `${say(5)} ${love}`,
    facts: {
      for: [say(2)],
      loves: [love, other, say(2)],
      hours: { zone: `Europe/${one(TOLD)}`, week: [[], [], [], [], [], [], []], note: say(4) },
      place: { words: say(4), city: say(1), country: say(1), map: web() },
      phone: '+43 660 7331 7331',
      mail: `${one(TOLD).toLowerCase()}@${one(TOLD).toLowerCase()}.example`,
      links: [{ id: id('u'), to: web(), says: say(2) }],
      song: { link: web(), title: say(3), by: say(2), cover: file() },
    },
    lists,
    look: {
      ...LOOK,
      ground,
      hand: say(1),
      letters: { way: say(1), set: say(1), ink: say(1), shade: say(1) },
    },
    rooms,
    bands,
    things,
    open: true,
    gift: { to: say(1), from: say(1), words: say(9), day: '2027-02-14' },
  };
}

/** What was done to it: by somebody, by an AI with a name of its own, each with words in it. */
export function privateSteps(page: PrivatePage): (StepLike & { says: string })[] {
  const at = (n: number) => new Date(Date.UTC(2027, 0, 1, 12, n)).toISOString();
  const says = 'Told Ottoline about the insulin';
  const [first, second] = page.things;
  const { things, bands, lists, facts } = page as unknown as Record<string, Json>;
  return [
    { n: 1, by: { who: 'code', name: 'first' }, says, at: at(1), ops: [] },
    {
      n: 2,
      by: { who: 'hand' },
      says,
      at: at(2),
      ops: [{ do: 'set', at: 'bands', to: bands ?? [] }],
    },
    {
      n: 3,
      by: { who: 'ai', name: 'Quillmarsh’s prayer' },
      says,
      at: at(3),
      ops: [
        { do: 'set', at: 'things', to: things ?? [] },
        { do: 'set', at: 'lists', to: lists ?? [] },
      ],
    },
    {
      n: 4,
      by: { who: 'hand', name: 'Jorvanna' },
      says,
      at: at(4),
      ops: [
        { do: 'set', at: 'facts', to: facts ?? {} },
        { do: 'set', at: `things/${first?.id}/fill/text`, to: 'Teskowitz kissed Isgard' },
        { do: 'move', in: 'things', id: second?.id ?? '', after: first?.id ?? null },
        { do: 'set', at: `things/${second?.id}/is`, to: second?.is ?? '' },
      ],
    },
  ];
}
