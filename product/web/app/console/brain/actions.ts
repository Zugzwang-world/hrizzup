'use server';

import { DatabaseBusyError, errorCode } from '@hrizzup/db';
import { revalidatePath } from 'next/cache';
import { goBack, learnNow, strike, switchOn } from '@/lib/brain/console.ts';
import type { Run } from '@/lib/brain/run.ts';

/**
 * The buttons of the brain's console page. Each asks `lib/brain/console.ts`, which gives anyone but an admin "not found" before anything
 * happens, and says in plain words what came of it.
 */

/** What a button shows once it was pressed. */
export type Pressed = { refused: string | null; saved?: string };

const field = (form: FormData, name: string): string => {
  const value = form.get(name);
  return typeof value === 'string' ? value : '';
};

/** Does it, and shows the page as it is now. What the database refuses becomes a line; anything else is ours to fix, and thrown. */
async function press(work: () => Promise<unknown>, saved?: string): Promise<Pressed> {
  try {
    await work();
  } catch (error) {
    if (error instanceof DatabaseBusyError) {
      return { refused: 'The database is busy. Try again in a moment.' };
    }
    // Class 22: a request in the wrong shape, which no button of this page sends.
    const code = errorCode(error);
    if (code !== 'P0002' && !code?.startsWith('22')) throw error;
    revalidatePath('/console/brain');
    return {
      refused:
        code === 'P0002'
          ? 'This version can’t come back any more.'
          : 'This can’t be read. Reload the page and try again.',
    };
  }
  revalidatePath('/console/brain');
  return { refused: null, ...(saved ? { saved } : {}) };
}

const ENDED: Readonly<Record<Extract<Run, { version: null }>['why'], string>> = {
  off: 'Learning is switched off, so there is nothing to run. Switch it on first.',
  running: 'It is learning right now. Reload the page in a minute.',
  'not yet': 'It has learnt today already.',
  late: 'Something changed while it was learning: somebody it read has left, or learning was switched off. Press again to start afresh.',
  preview: 'This is a preview, and it shares its pages with staging. Learning runs there only.',
  broken: 'That didn’t work, and nothing was changed. Try again in a moment.',
};

export async function learnAction(): Promise<Pressed> {
  let run: Run | undefined;
  const done = await press(async () => {
    run = await learnNow();
  });
  if (!run) return done;
  if (run.version === null) return { refused: ENDED[run.why] };
  const saved = run.passed
    ? `Version ${run.version} is made, and it passed its exam.`
    : `Version ${run.version} is made, but it failed its exam. What was live stays.`;
  return { refused: null, saved };
}

export async function strikeAction(_before: Pressed, form: FormData): Promise<Pressed> {
  const way = field(form, 'way');
  const isStruck = field(form, 'struck') === 'yes';
  return press(async () => {
    await strike(way, isStruck);
  });
}

export async function goBackAction(_before: Pressed, form: FormData): Promise<Pressed> {
  const version = field(form, 'version');
  return press(() => goBack(version === '' ? null : Number(version)));
}

export async function switchAction(_before: Pressed, form: FormData): Promise<Pressed> {
  return press(() => switchOn(field(form, 'on') === 'yes'));
}
