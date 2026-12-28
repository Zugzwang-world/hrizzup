import { createHash } from 'node:crypto';
import type { Op, Records } from '@hrizzup/page';
import { ANSWER, EXAMPLES, MOVES, RULES, SMALL, START } from '@hrizzup/remix/told';
import type { PageRow } from '../studio/store.ts';
import { thingsFor } from './find.ts';
import { movesIn } from './loose.ts';
import { withoutSent } from './ours.ts';
import { briefText, heldOf, pageText, plain, reachIn, tell } from './told.ts';
import { work } from './work.ts';

/**
 * For an AI that can't come in by itself: one text that holds everything it needs, taken over by hand or sent from the person's own
 * browser, and what comes back, read as moves (docs/design/ai-door.md, rule 14).
 */
const LEAST_PAGE = 1_500;
/** Up to this length everything is said in one breath: it goes into an address. */
const SMALL_MOST = 7_000;
/** From this length on there is room for every move with all it takes. */
const ROOM_FOR_LONG = 16_000;

export function textFor(
  row: PageRow,
  shelf: Records,
  { wish, for: way, most }: { wish: string; for: 'paste' | 'free'; most: number },
): string {
  const worked = EXAMPLES.map(({ asked, answer }) => `They: ${asked}\nYou: ${answer}`).join('\n\n');
  const now = wish && `What they want now: ${plain(wish, 2000)}`;
  const ours = (
    way === 'paste' && most <= SMALL_MOST
      ? [SMALL, now]
      : way === 'paste'
        ? [
            START,
            // By hand it is all one message; from the browser the wish comes after it, as the person's own.
            now,
            ANSWER.paste,
            RULES,
            `The moves\n${most >= ROOM_FOR_LONG ? MOVES.long : MOVES.short}`,
            EXAMPLES[1] && `For example\nThey: ${EXAMPLES[1].asked}\nYou: ${EXAMPLES[1].answer}`,
          ]
        : [START, ANSWER.free, RULES, `The moves\n${MOVES.few}`, `For example\n${worked}`]
  )
    .concat(canPut(row, shelf))
    .filter(Boolean)
    .join('\n\n');
  const held = heldOf(row);
  const about = briefText(held.page, shelf);
  const room = Math.max(LEAST_PAGE, most - ours.length - about.length - 200);
  const theirs = reachIn(row).hide([pageText(held, shelf, room), about].join('\n'));
  return tell(ours, theirs);
}

const canPut = (row: PageRow, shelf: Records): string => {
  const things = thingsFor(row, shelf, 6);
  return things.length > 0
    ? `Things you can put: the key, and what it is\n${things.join('\n')}`
    : '';
};

export type Back = { steps: { ops: Op[]; says: string }[]; left: string[]; words?: string };
const MOVES_MOST = 12;
const LINE = 200;

export function readBack(row: PageRow, shelf: Records, text: string, zone?: string): Back {
  const { moves, say, isCut } = movesIn(withoutSent(text));
  const seed = createHash('sha256').update(`${row.id}/${row.rev}/${text}`).digest('hex');
  const { done } = work(row.page, shelf, moves.slice(0, MOVES_MOST), {
    files: Object.keys(row.files),
    seed,
    words: row.started?.words,
    zone,
  });
  const left = done.flatMap((one) => (one.ok ? [] : [plain(one.says, LINE)]));
  if (moves.length > MOVES_MOST) left.push(`Only the first ${MOVES_MOST} changes were taken.`);
  if (isCut) left.push('The end of the answer is missing, and one change with it.');
  if (moves.length === 0 && say === undefined) left.push('There are no changes in this answer.');
  return {
    steps: done.flatMap((one) =>
      one.ok && one.ops.length > 0 ? [{ ops: one.ops, says: one.says }] : [],
    ),
    left,
    ...(say?.trim() ? { words: plain(say, 1000) } : {}),
  };
}
