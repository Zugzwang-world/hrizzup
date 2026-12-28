import { Desk, No, namer, type Why } from './desk.ts';
import { fact } from './facts.ts';
import { rejoin } from './joins.ts';
import { band, light, look, place } from './laying.ts';
import { list } from './lists.ts';
import { bytes, type Done, line, type MovesAs } from './means.ts';
import type { Op, Page } from './page.ts';
import { away, draw, piece, room } from './parts.ts';
import type { Shelf } from './shelf.ts';
import { pour, put, swap, words } from './things.ts';
import type { SaidMove } from './vocabulary.ts';

export type { Why } from './desk.ts';
export { line, type MovesAs } from './means.ts';

export type Answer =
  | {
      readonly ok: true;
      readonly ops: readonly Op[];
      /** The line the person reads in the history. */
      readonly says: string;
      /** What is worth knowing besides: what found no place, what is still empty. */
      readonly note?: string;
      /** Ids of what is new. */
      readonly made: readonly string[];
      /** What it was about, for the thin line that runs round it. */
      readonly on?: string;
    }
  | {
      readonly ok: false;
      readonly why: Why;
      /** What is wrong and what to do instead. */
      readonly says: string;
    };

/** One move, as steps and a line. Nothing here changes the page it is given. */
export function moves(page: Page, shelf: Shelf, move: SaidMove, as: MovesAs = {}): Answer {
  const desk = new Desk(page, shelf, namer(as.seed));
  try {
    const { says, note: more, made = [], on } = act(desk, move, as);
    desk.tidy();
    rejoin(desk);
    const there = (id: string) =>
      (['things', 'bands', 'lists', 'rooms'] as const).some((all) =>
        desk.page[all].some((one) => one.id === id),
      );
    const { ops } = desk;
    if (ops.length > 200 || bytes(ops) > 64 * 1024)
      throw new No('full', 'That is too much at once. Do it in two or three moves.');
    if (ops.length && bytes(desk.page) > 256 * 1024)
      throw new No('full', 'The page is full. Take something away first.');
    const note = [more, ...desk.notes].filter(Boolean).join(' ');
    const own = move.says ? line(move.says) : '';
    return {
      ok: true,
      ops,
      says: own || line(says),
      made: made.filter(there),
      ...(on && there(on) ? { on } : {}),
      ...(ops.length === 0
        ? { note: 'Nothing changed: that is how it already is.' }
        : note
          ? { note }
          : {}),
    };
  } catch (error) {
    if (error instanceof No) return { ok: false, why: error.why, says: error.message };
    throw error;
  }
}

/** Several, each on what the one before left. One that can't be done doesn't stop the others. */
export function several(
  page: Page,
  shelf: Shelf,
  list: readonly SaidMove[],
  as: MovesAs = {},
): { page: Page; done: Answer[] } {
  let now = page;
  let it = as.it;
  const done: Answer[] = [];
  for (const [n, move] of list.entries()) {
    const answer = moves(now, shelf, move, {
      ...as,
      ...(it ? { it } : {}),
      ...(as.seed === undefined ? {} : { seed: `${as.seed}/${n}` }),
    });
    done.push(answer);
    if (!answer.ok) continue;
    const desk = new Desk(now, shelf);
    desk.do(...answer.ops);
    now = desk.page;
    it = answer.made.at(-1) ?? answer.on ?? it;
  }
  return { page: now, done };
}

function act(desk: Desk, move: SaidMove, as: MovesAs): Done {
  const { it } = as;
  const meant = (said: string) => (it && /^(it|this|that)$/i.test(said.trim()) ? it : said);
  const one = {
    ...move,
    ...('on' in move && move.on ? { on: meant(move.on) } : {}),
    ...('with' in move && move.with ? { with: move.with.map(meant) } : {}),
    ...('where' in move && move.where && it
      ? { where: move.where.replace(/\b(?:it|this|that)(?=\s*(?:,|$))/gi, it) }
      : {}),
  } as SaidMove;
  switch (one.do) {
    case 'put':
      return put(desk, { ...one, is: one.what }, as);
    case 'own':
      return put(desk, { ...one, is: `own/${one.what}` }, as);
    case 'words':
      return words(desk, one, as);
    case 'swap':
      return swap(desk, one, as);
    case 'pour':
      return pour(desk, one, as);
    case 'list':
      return list(desk, one, as);
    case 'band':
      return band(desk, one, as);
    case 'place':
      return place(desk, one);
    case 'light':
      return light(desk, one);
    case 'look':
      return look(desk, one, as);
    case 'piece':
      return piece(desk, one);
    case 'draw':
      return draw(desk, one, as);
    case 'away':
      return away(desk, one, as);
    case 'room':
      return room(desk, one);
    case 'fact':
      return fact(desk, one, as);
  }
}
