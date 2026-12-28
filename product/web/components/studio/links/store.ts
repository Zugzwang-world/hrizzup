import { switched } from '@hrizzup/page';
import { toast } from '@/components/ui/toast.ts';
import { type Answer, ask, type Link } from '../calls.ts';
import { both, type Turned } from './shows.ts';

/**
 * A page's links, the same for the studio's drawers and the links screen. A switch moves at once; the server hears of it a moment
 * later. What it hasn't confirmed is said plainly, because somebody believes that something is hidden.
 */
export type LinksNow = {
  links: readonly Link[] | null;
  /** `sending`: on its way. `kept`: the last change stands for everybody. `waits`: no connection, tried again by itself. `later`: links
   * aren't there yet. */
  state: 'still' | 'sending' | 'kept' | 'waits' | 'wrong' | 'later';
};

/** `show` and `hide` hold only what was just switched. */
type Change = Partial<Pick<Link, 'name' | 'ends' | 'off'> & Turned>;

/** Two changes as one: what the finger said last stands. */
function after(first: Change | undefined, then: Change): Change {
  const all = { ...first, ...then };
  if (!first || !(then.show || then.hide)) return all;
  const turned = both(
    { show: first.show ?? [], hide: first.hide ?? [] },
    { show: then.show ?? [], hide: then.hide ?? [] },
  );
  return { ...all, ...turned };
}

const put = (link: Link, change: Change | undefined): Link => {
  if (!change) return link;
  const { show, hide, ...rest } = change;
  return { ...switched(link, { show: show ?? [], hide: hide ?? [] }), ...rest };
};

const PAUSE = 300;
const AGAIN = 4000;

export type LinksStore = ReturnType<typeof makeStore>;

const stores = new Map<string, LinksStore>();

export function linksOf(id: string): LinksStore {
  const found = stores.get(id) ?? makeStore(id);
  stores.set(id, found);
  return found;
}

function makeStore(id: string) {
  let now: LinksNow = { links: null, state: 'still' };
  const hears = new Set<() => void>();
  /** What the server hasn't confirmed yet, by link. */
  const waiting = new Map<string, Change>();
  const later = new Map<string, ReturnType<typeof setTimeout>>();
  let busy = 0;

  const tell = (next: Partial<LinksNow>) => {
    now = { ...now, ...next };
    for (const one of hears) one();
  };
  const swap = (link: Link) =>
    tell({ links: (now.links ?? []).map((one) => (one.id === link.id ? link : one)) });

  const going = new Set<Promise<void>>();
  const send = (link: string) => {
    const one = sendNow(link).finally(() => going.delete(one));
    going.add(one);
    return one;
  };
  const sendNow = async (link: string) => {
    clearTimeout(later.get(link));
    later.delete(link);
    const change = waiting.get(link);
    if (!change) return;
    waiting.delete(link);
    busy += 1;
    tell({ state: 'sending' });
    const answer = await ask('links.set', { id, link, ...change });
    busy -= 1;
    if (answer.ok) {
      // Switched again meanwhile: what the finger said last stands.
      swap(put(answer.link, waiting.get(link)));
      if (answer.note) toast({ says: answer.note });
      if (busy === 0 && waiting.size === 0) tell({ state: 'kept' });
      return;
    }
    waiting.set(link, after(change, waiting.get(link) ?? {}));
    if (answer.why === 'lost' || answer.why === 'slow-down') {
      tell({ state: 'waits' });
      later.set(
        link,
        setTimeout(() => void send(link), AGAIN),
      );
      return;
    }
    // Refused: what really stands is shown again, so nobody believes in a switch that did nothing.
    waiting.delete(link);
    tell({ state: 'wrong' });
    await load();
  };

  const load = async (): Promise<void> => {
    const answer = await ask('links.list', { id });
    // Until the server's links speak of what they show and hide, there are none here.
    if (answer.ok && answer.links.every((one) => one.show)) {
      tell({
        links: answer.links.map((link) => put(link, waiting.get(link.id))),
        ...(now.links ? {} : { state: 'still' }),
      });
    } else if (!now.links) {
      tell({ state: answer.ok || answer.why === 'not-here' ? 'later' : 'waits' });
    }
  };

  return {
    now: () => now,
    listen: (one: () => void) => {
      hears.add(one);
      return () => hears.delete(one);
    },
    load,
    change(link: string, change: Change) {
      const was = now.links?.find((one) => one.id === link);
      if (!was) return;
      swap(put(was, change));
      waiting.set(link, after(waiting.get(link), change));
      clearTimeout(later.get(link));
      later.set(
        link,
        setTimeout(() => void send(link), PAUSE),
      );
      if (now.state !== 'sending') tell({ state: 'sending' });
    },
    /** What still waits goes now: the screen is being left, or somebody wants to see what a link really shows. */
    async hurry(): Promise<void> {
      for (const link of [...waiting.keys()]) void send(link);
      await Promise.all(going);
    },
    async make(one: { name: string } & Turned) {
      const answer = await ask('links.make', { id, ...one });
      if (answer.ok) tell({ links: [...(now.links ?? []), answer.link] });
      return answer;
    },
    async renew(link: string): Promise<Answer<{ link: Link; note?: string }>> {
      const answer = await ask('links.set', { id, link, renew: true });
      if (answer.ok) swap(put(answer.link, waiting.get(link)));
      return answer;
    },
    async throwAway(link: string) {
      const answer = await ask('links.off', { id, link });
      if (answer.ok) {
        waiting.delete(link);
        tell({ links: (now.links ?? []).filter((one) => one.id !== link) });
      }
      return answer;
    },
  };
}
