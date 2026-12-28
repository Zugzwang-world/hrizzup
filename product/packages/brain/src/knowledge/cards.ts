import type { Card } from '../types.ts';
import { COLOURS, DOINGS, ERAS, GOES, JOBS, KINDS, MADE, MOODS } from '../words.ts';
import { ROWS } from './elements.ts';

/**
 * The library: a card for every finished element, from the note it was made with. Kept as rows of
 * numbers (each points into the fixed lists), because the whole library travels to the browser.
 */
export type Row = readonly [
  key: string,
  job: readonly number[],
  kind: number,
  mood: readonly number[],
  goes: readonly number[],
  made: readonly number[],
  era: number,
  doing: number,
  colours: readonly number[],
  measures: readonly [
    loud: number,
    full: number,
    dark: number,
    warm: number,
    moves: number,
    straight: number,
  ],
  takes: readonly string[],
  opens: readonly string[],
  waits: 0 | 1,
];

function named<T>(list: readonly T[], at: readonly number[]): T[] {
  return at.map((i) => list[i]).filter((word) => word !== undefined);
}

function cardOfRow(row: Row): Card {
  const [id, job, kind, mood, goes, made, era, doing, colours, measures, takes, opens, waits] = row;
  const [loud, full, dark, warm, moves, straight] = measures;
  return {
    id,
    sort: id.startsWith('core/') ? 'core' : 'element',
    job: named(JOBS, job),
    kind: KINDS[kind] ?? 'object',
    mood: named(MOODS, mood),
    goes: named(GOES, goes),
    made: named(MADE, made),
    era: ERAS[era] ?? 'no time',
    doing: DOINGS[doing] ?? 'to use',
    colours: named(COLOURS, colours),
    loud,
    full,
    dark,
    warm,
    moves,
    straight,
    takes,
    gives: [],
    opens,
    ...(waits ? { waits: true as const } : {}),
  };
}

export const CARDS: ReadonlyMap<string, Card> = new Map(
  ROWS.map((row) => [row[0], cardOfRow(row)]),
);

export function cardFor(key: string): Card | undefined {
  return CARDS.get(key);
}
