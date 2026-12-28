import type { StepLike } from '../learn/digest.ts';
import type { Op, PageLike } from '../page.ts';

/** How the builder carries steps out. The tests hand in the page package's own. */
export type Carry = (page: never, ops: never) => { page: unknown; back: unknown };

export type Written = StepLike & { back: readonly Op[]; says: string };

export const HAND = { who: 'hand' } as const;
export const IDEA = { who: 'code', name: 'idea' } as const;
export const AI = { who: 'ai', name: 'some model' } as const;

/** A page with everything that was ever done to it, as the builder keeps it: one step a minute. */
export class Diary<P extends PageLike> {
  page: P;
  readonly steps: Written[] = [];
  private readonly carry: Carry;

  /** A page that is there from the start is a first step that sets it, as a chosen or copied page is. */
  constructor(page: P, carry: Carry, first: StepLike['by'] = { who: 'code', name: 'first' }) {
    this.page = page;
    this.carry = carry;
    const all = page as unknown as Record<string, never>;
    this.do(
      first,
      ['lists', 'rooms', 'bands', 'things'].map((at): Op => ({ do: 'set', at, to: all[at] ?? [] })),
    );
  }

  do(by: StepLike['by'], ops: readonly Op[], undoes?: number): number {
    const { page, back } = this.carry(this.page as never, ops as never) as { page: P; back: Op[] };
    this.page = page;
    const n = this.steps.length + 1;
    const at = new Date(Date.UTC(2027, 0, 1, 12, n)).toISOString();
    const says = `Step ${n}`;
    this.steps.push({ n, by, says, ops, back, at, ...(undoes === undefined ? {} : { undoes }) });
    return n;
  }

  /** Takes one step back, whoever made it. Taking that one back again brings the first one in. */
  undo(n: number): number {
    const step = this.steps[n - 1];
    if (!step) throw new Error(`there is no step ${n}`);
    return this.do(HAND, step.back, n);
  }
}
