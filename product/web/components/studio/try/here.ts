'use client';

import type { Files } from '@hrizzup/page';
import { says } from '@/content/words/studio.ts';
import type { Caller } from '@/lib/studio/call.ts';
import { type Draft, openDraft } from '@/lib/studio/draft.ts';
import { browserBox, type Kept } from '@/lib/studio/draft-box.ts';
import type { Held, Store } from '@/lib/studio/store.ts';
import type { Start } from '../open.ts';
import { travelBox } from '../travel-box.ts';
import { forgetLinks, linksHere } from './links-here.ts';

/**
 * A studio that needs no server: the page to try things on, its changes and its photos stay in this browser. The rules are the
 * server's own (rules.ts), so what works here works there; only where it is kept differs.
 */
const box = browserBox();

/** The page as it was left here the last time, or as it begins. */
async function begun(id: string, begins: Start): Promise<Start> {
  const [kept, brought] = await Promise.all([box.page(id), travelBox().all(id)]);
  if (!kept) return begins;
  // A photo's address is only good until the window closes. Its new one comes when the studio opens (travel.ts).
  const mine = brought.map(({ facts }) => [facts.id, { ...facts, url: '' }]);
  return { ...kept, files: { ...kept.files, ...Object.fromEntries(mine) } };
}

/** Begins again: nothing of what was tried stays. */
export async function beginAgain(id: string, begins: Start): Promise<void> {
  const [unsent, brought] = await Promise.all([box.unsent(id), travelBox().all(id)]);
  await box.drop(id, unsent);
  await Promise.all(brought.map(({ facts }) => travelBox().drop(id, facts.id)));
  await box.keep(id, begins);
  forgetLinks(id);
}

function callHere(id: string, start: Start): Caller {
  let now: Kept = start;
  const files = async (): Promise<Files> => {
    const brought = (await travelBox().all(id)).map(({ facts }) => [facts.id, facts]);
    return { ...now.files, ...Object.fromEntries(brought) };
  };
  const held = async (): Promise<Held> => ({
    row: {
      ...{ id, sort: 'mine', rev: now.rev, page: now.page, files: await files() },
      ...{ isKept: false, live: null, started: null, made: '', touched: '' },
    },
    files: async (ids) =>
      Object.fromEntries(
        Object.values(await files())
          .filter((one) => ids.includes(one.id))
          .map((facts) => [
            facts.id,
            { id: facts.id, sort: facts.sort, state: 'here', bytes: facts.bytes, facts },
          ]),
      ),
    lines: async () => now.steps,
    steps: async (numbers) => now.steps.filter((step) => numbers.includes(step.n)),
    write: async (page, steps) => {
      const at = new Date().toISOString();
      const made = steps.map((step, i) => ({ ...step, n: now.rev + i + 1, at }));
      now = {
        ...now,
        page,
        rev: now.rev + made.length,
        steps: [...now.steps, ...made].slice(-300),
      };
      return null;
    },
    since: async (rev) => ({
      rev: now.rev,
      files: {},
      steps: now.steps.filter((step) => step.n > rev),
    }),
  });
  const store = {
    pages: {
      hold: async <T>(_: unknown, __: string, work: (one: Held) => Promise<T>) =>
        work(await held()),
    },
  } as unknown as Store;

  return (async (name: string, input: { base: number; steps: unknown[] }) => {
    if (name === 'steps.add') {
      // The rules come with the first change: whoever only looks doesn't wait for them.
      const { addHere } = await import('./rules.ts');
      return { ok: true, ...(await addHere(store, id, input.base, input.steps, now)) };
    }
    if (name === 'steps.since') {
      return { ok: true, rev: now.rev, steps: [], here: { screens: 1 } };
    }
    return { ok: false, why: 'not-here', says: '' };
  }) as unknown as Caller;
}

/** The page as it was left here, open for changes. */
export async function openHere(id: string, begins: Start): Promise<Draft> {
  const start = await begun(id, begins);
  return openDraft(id, { start, call: callHere(id, start) });
}

/** What a screen asks about such a page. What would leave this browser isn't done: `stays`. */
export function answerHere(name: string, input: { id: string }): object {
  if (name === 'knows.get') return { ok: true, no: [], learn: false };
  if (name === 'knows.set') return { ok: true };
  if (name === 'page.versions') return { ok: true, versions: [] };
  const links = name.startsWith('links.') ? linksHere(name, input) : null;
  return links ? { ok: true, ...links } : { ok: false, why: 'stays', says: says.trial.needs };
}
