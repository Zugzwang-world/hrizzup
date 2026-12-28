'use client';

import {
  type ElementRecord,
  type Files,
  isOwn,
  ownRecords,
  type Page,
  type Records,
  type Step,
} from '@hrizzup/page';
import { says } from '@/content/words/studio.ts';
import type { Caller } from '@/lib/studio/call.ts';
import { type Draft, openDraft } from '@/lib/studio/draft.ts';
import { browserBox, type Kept } from '@/lib/studio/draft-box.ts';
import { addSteps } from '@/lib/studio/steps.ts';
import type { Me, Store } from '@/lib/studio/store.ts';
import type { Start } from '../open.ts';
import { travelBox } from '../travel-box.ts';
import { forgetLinks, linksHere } from './links-here.ts';

/**
 * A studio that needs no server: the page to try things on, its changes and its photos stay in this browser. The rules are the
 * server's own (`addSteps`), so what works here works there; only where it is kept differs.
 */
const nobody: Me = { secret: 'here', account: null };
const recordsHere: Readonly<Record<string, ElementRecord>> = ownRecords;
const shelf: Records = { get: (is) => (isOwn(is) ? recordsHere[is] : undefined) };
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
  const store = {
    pages: { get: async () => ({ id, page: now.page, rev: now.rev }) },
    files: { of: files, facts: files },
    steps: {
      list: async () => ({ first: start.page, steps: now.steps }),
      since: async (_: Me, __: string, rev: number) => now.steps.filter((step) => step.n > rev),
      write: async (_: Me, __: string, rev: number, page: Page, made: Step[]) => {
        if (rev !== now.rev) return false;
        now = { ...now, page, rev: rev + made.length, steps: [...now.steps, ...made].slice(-300) };
        return true;
      },
    },
  } as unknown as Store;

  return (async (name: string, input: { base: number; steps: unknown[] }) => {
    if (name === 'steps.add') {
      return { ok: true, ...(await addSteps(store, nobody, id, input.base, input.steps, shelf)) };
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
