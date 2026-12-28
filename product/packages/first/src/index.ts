import {
  type Answers,
  apply,
  type Band,
  emptyPage,
  type Facets,
  type Files,
  type Json,
  type Look,
  newId,
  type Op,
  type Page,
  type Thing,
} from '@hrizzup/page';

export type { Answers, Facets } from '@hrizzup/page';
export type { Ask, Result, Way } from './way.ts';
export { type Given, runWay, type Told, ways } from './ways.ts';

/** What a website can be: a list of jobs to fill, never a template. */
export type Shape = { id: string; for: Facets; roles: Role[] };
export type Role = {
  job: string;
  ways: Band['way'][];
  needs: string[];
  wants: string[];
  least: number;
  most: number;
};

type Part = { way: Band['way']; things: { is: string; fill: Json }[] };

const COLOURS: [Look['colours'], Look['colours'], Look['colours']] = [
  ['#ffffff', '#ffffff', '#161616', '#161616', '#5c5c5c'],
  ['#16202b', '#1f2c3a', '#f4f1ea', '#f0b84c', '#9fb7c9'],
  ['#efe6d4', '#fbf6ea', '#2a2117', '#8c2f1b', '#3f5a3c'],
];

/** Three first pages made from what somebody told us, by plain code. The same seed gives the same three. */
export function firstPages(answers: Answers, files: Files, seed: number): [Page, Page, Page] {
  const title = { is: 'own/title', fill: { words: answers.name } };
  const says = answers.words ?? answers.line;
  const words = says ? [{ is: 'own/words', fill: { words: says } }] : [];
  const pictures = answers.files
    .filter((id) => files[id]?.sort !== 'sound')
    .map((id) => ({ is: 'own/picture', fill: { picture: id } }));
  const link = answers.link
    ? [
        {
          is: 'own/link',
          fill: { to: answers.link, says: answers.link.replace(/^https:\/\//, '') },
        },
      ]
    : [];
  const loves =
    answers.loves.length > 0
      ? [{ is: 'own/words', fill: { words: answers.loves.join(', ') } }]
      : [];
  const shapes: [Part[], Part[], Part[]] = [
    [
      { way: 'one', things: [title, ...words] },
      { way: 'grid', things: pictures },
      { way: 'list', things: [...loves, ...link] },
    ],
    [
      { way: 'full', things: [...pictures.slice(0, 1), title] },
      { way: 'one', things: [...words, ...link] },
      { way: 'strip', things: pictures.slice(1) },
    ],
    [
      { way: 'side', things: [title, ...pictures.slice(0, 1)] },
      { way: 'list', things: [...words, ...loves] },
      { way: 'one', things: [...pictures.slice(1), ...link] },
    ],
  ];
  return shapes.map((parts, i) => made(answers, parts, COLOURS[(i + seed) % 3] ?? COLOURS[0])) as [
    Page,
    Page,
    Page,
  ];
}

function made(answers: Answers, parts: Part[], colours: Look['colours']): Page {
  const start = emptyPage(answers.kind, answers.name);
  const ops: Op[] = [{ do: 'set', at: 'look/colours', to: colours }];
  if (answers.line) ops.push({ do: 'set', at: 'line', to: answers.line });
  if (answers.loves.length > 0) ops.push({ do: 'set', at: 'facts/loves', to: answers.loves });
  if (answers.for.length > 0) ops.push({ do: 'set', at: 'facts/for', to: answers.for });
  if (answers.gift) ops.push({ do: 'set', at: 'gift', to: answers.gift });
  for (const part of parts.filter((one) => one.things.length > 0)) {
    const band = newId('band');
    ops.push({ do: 'add', in: 'bands', one: { id: band, room: '', way: part.way } satisfies Band });
    for (const { is, fill } of part.things) {
      const thing: Thing = { id: newId('thing'), band, is, ver: 1, fill, look: {} };
      ops.push({ do: 'add', in: 'things', one: thing as { id: string } & { [key: string]: Json } });
    }
  }
  return apply(start, ops).page;
}
