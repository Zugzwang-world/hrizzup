'use client';

import { useActionState } from 'react';
import type { Pressed } from '@/app/console/brain/actions.ts';
import { BUTTON, Refusal } from '../controls.tsx';
import { Saved } from '../social/controls.tsx';
import { Reveal } from '../social/reveal.tsx';

/**
 * One button of the brain's console page, as a form of its own: it works before the page's script is there. With `asks`, the button is
 * a link-like line first; pressed, it asks the question, and only the button under that does anything.
 */
export function Press({
  action,
  sends = {},
  label,
  waits,
  asks,
  about,
}: {
  action: (before: Pressed, form: FormData) => Promise<Pressed>;
  sends?: Record<string, string>;
  label: string;
  /** What the button says while it works. */
  waits: string;
  asks?: { first: string; question: string };
  /** For a list with one button a row: what this one is about, for whoever hears the page. */
  about?: string;
}) {
  const [state, run, isPending] = useActionState(action, { refused: null });
  const form = (
    <form action={run} className="mt-3 grid gap-3" data-testid="brain-press">
      {asks ? <p className="max-w-3xl">{asks.question}</p> : null}
      {Object.entries(sends).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <div>
        <button
          type="submit"
          disabled={isPending}
          className={BUTTON}
          {...(about ? { 'aria-label': `${label}: ${about}` } : {})}
        >
          {isPending ? waits : label}
        </button>
      </div>
      <Refusal message={state.refused} />
      <Saved message={state.saved} />
    </form>
  );
  return asks ? <Reveal label={asks.first}>{form}</Reveal> : form;
}
