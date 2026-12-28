import type { Page, Step } from '@hrizzup/page';
import type { Shown } from '@/lib/studio/draft.ts';

/** What an AI did beside the steps somebody has seen, without what was taken back again. */
export function turnOf(steps: readonly Shown[], seen: ReadonlySet<string>): Shown[] {
  const undone = new Set(steps.map((step) => step.undoes).filter((n) => n !== undefined));
  return steps.filter(
    (step) =>
      !seen.has(step.ref) &&
      step.by.who === 'ai' &&
      step.undoes === undefined &&
      !undone.has(step.n),
  );
}

export type Touched = { things: string[]; bands: string[]; whole: boolean };

/** The steps there are, to know the new ones by. */
export const refsOf = (steps: readonly Shown[]): ReadonlySet<string> =>
  new Set(steps.map((step) => step.ref));

/** Where on the page a step is seen: the things and parts it changed, or the page as a whole. */
export function touchedBy(page: Page, step: Pick<Step, 'ops'>): Touched {
  const things = new Set<string>();
  const bands = new Set<string>();
  let whole = false;
  const pours = (from: string) => {
    for (const thing of page.things) {
      const fill = JSON.stringify(thing.fill ?? null);
      if (fill.includes(`"$from":"${from}`)) things.add(thing.id);
    }
  };
  for (const op of step.ops) {
    const at = op.do === 'set' || op.do === 'cut' ? op.at : op.in;
    const [part = '', id] = at.split('/');
    const named = id ?? (op.do === 'add' ? op.one.id : 'id' in op ? op.id : undefined);
    if (part === 'things' && named) things.add(named);
    else if (part === 'bands' && named) bands.add(named);
    else if (part === 'lists' && named) pours(`lists/${named}`);
    else if (part === 'facts') pours(id ? `facts/${id}` : 'facts');
    else if (part === 'name' || part === 'line') pours(part);
    else if (part === 'look') whole = true;
  }
  return {
    things: [...things].filter((id) => page.things.some((one) => one.id === id)),
    bands: [...bands].filter((id) => page.bands.some((one) => one.id === id)),
    whole,
  };
}

const WORDS = [
  'No',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
];

/** "Seven changes". */
export const changes = (count: number): string =>
  `${WORDS[count] ?? count} ${count === 1 ? 'change' : 'changes'}`;
