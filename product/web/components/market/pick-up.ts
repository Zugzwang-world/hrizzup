import { type ElementRecord, emptyPage, land, newId, type Op, type Page } from '@hrizzup/page';
import { load as realLoad } from '@hrizzup/shelf/load';
import { market } from '@/content/words/market.ts';
import { type Caller, call as realCall } from '@/lib/studio/call.ts';
import { pageOf, thingOf } from './yours.ts';

/** What somebody picks up: an element, or how a whole page looks. */
export type PickedUp =
  | { key: string; version: number; name: string }
  | { look: Page['look']; name: string };

type With = { call: Caller; load: (key: string, version: number) => Promise<ElementRecord | null> };

/** Where it can be seen now, or the line that says why it isn't there. */
export type Picked = { to: string } | { says: string };

/** What one wish is known by, its ticket. It stays the same however often somebody has to tap, so an answer lost on the way puts nothing on twice. */
export type Ticket = { step: string; thing: string };
export const newTicket = (): Ticket => ({ step: newId('step'), thing: newId('thing') });

/** The longest name that fits into the line their page's history shows. */
const LONGEST = 50;
const short = (name: string) => {
  const letters = [...name];
  return letters.length > LONGEST
    ? `${letters
        .slice(0, LONGEST - 1)
        .join('')
        .trimEnd()}…`
    : name;
};

/** The steps that bring it onto a page. */
async function stepsFor(
  page: Page,
  what: PickedUp,
  thing: string,
  load: With['load'],
): Promise<Op[] | undefined> {
  if ('look' in what) return [{ do: 'set', at: 'look', to: what.look }];
  const record = await load(what.key, what.version);
  if (!record) return undefined;
  const last = page.bands.filter(({ room }) => room === '').at(-1);
  const where = { below: last?.id ?? null, room: '' };
  return land(page, thingOf(page, record, thing), where, () => newId('band'));
}

/** A refusal as its line. What the call says about being offline is meant for the studio, which keeps things: here nothing is kept. */
const why = ({ why: reason, says }: { why: string; says: string }): Picked => ({
  says: reason === 'offline' ? market.offline : says,
});

/**
 * "Put it on my page." It goes to the end of the page they worked on last, filled with their words, as one step they can take back.
 * Somebody without a page has one from then on, with this as the first thing on it.
 */
export async function pickUp(
  what: PickedUp,
  ticket: Ticket,
  { call, load }: With = { call: realCall, load: realLoad },
): Promise<Picked> {
  const mine = await call('page.mine', {});
  if (!mine.ok) return why(mine);
  const mineNow = pageOf(mine.pages);
  const draft = mineNow
    ? await call('page.get', { id: mineNow.id })
    : await call('page.start', { page: emptyPage('person', market.newPage) });
  if (!draft.ok) return why(draft);
  const { id, page, rev } = draft;
  const at = 'look' in what ? '' : `&at=${ticket.thing}`;
  const there = { to: `/studio?page=${id}${at}` };
  // It got there the last time, only the answer didn't come back.
  if (page.things.some((thing) => thing.id === ticket.thing)) return there;
  const ops = await stepsFor(page, what, ticket.thing, load);
  if (!ops) return { says: market.gone };
  const step = { ref: ticket.step, says: market.took(short(what.name)), ops };
  const added = await call('steps.add', { id, base: rev, steps: [step] });
  if (!added.ok) return why(added);
  const [refused] = added.refused;
  return refused ? { says: refused.says } : there;
}
