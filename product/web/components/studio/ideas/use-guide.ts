'use client';

import type { Json, Page } from '@hrizzup/page';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { touchedBy } from '../ai/turns.ts';
import type { Desk } from '../desk.ts';
import { carryOut, type Idea, ideasOf, meanwhile, type Shown } from './ideas-of.ts';
import { keptOf } from './kept.ts';
import { waitFor } from './timing.ts';

/** An idea that stands on the page, not put on yet. */
export type Standing = Shown & {
  idea: Idea;
  /** The page it was drawn for: once that changes, the idea is over. */
  of: Page;
  value?: Json;
  /** It came by itself, or somebody picked it from the four. */
  asked: boolean;
};

export type Guide = {
  standing: Standing | null;
  /** Lets an idea stand, or stand anew with an answer. False when the page has moved on. */
  stand: (idea: Idea, asked: boolean, value?: Json) => Promise<boolean>;
  /** "Not now", "Never", or it turned out to lie where nobody looks. */
  leave: (how: 'later' | 'never' | 'gone') => void;
};

const ACTS = ['pointerdown', 'pointerup', 'keydown', 'wheel', 'touchmove', 'scroll'] as const;

/**
 * One idea at a time, on the page itself. It comes when nobody has touched anything for a while, where they are looking, and goes as
 * soon as a finger comes down somewhere else.
 */
export function useGuide(live: React.RefObject<Desk>, busy: () => boolean, opened: number): Guide {
  const [standing, setStanding] = useState<Standing | null>(null);
  const now = useRef(standing);
  now.current = standing;
  const later = useRef(0);
  const shown = useRef<string[]>([]);
  const again = useRef(() => {});

  const stand = useCallback(
    async (idea: Idea, asked: boolean, value?: Json): Promise<boolean> => {
      const { page } = live.current;
      const seen = await carryOut(idea, page, value ?? meanwhile(idea));
      if (live.current.page !== page) return false;
      if (!seen && !idea.asks) return false;
      setStanding({
        idea,
        asked,
        of: page,
        ...(seen ?? { page, ops: [], says: idea.done }),
        ...(value === undefined ? {} : { value }),
      });
      shown.current = [...shown.current.filter((id) => id !== idea.id), idea.id].slice(-40);
      return true;
    },
    [live],
  );
  const leave = useCallback((how: 'later' | 'never' | 'gone') => {
    if (!now.current) return;
    if (how === 'later' && !now.current.asked) later.current += 1;
    now.current = null;
    setStanding(null);
    if (how !== 'gone') again.current();
  }, []);

  useEffect(() => {
    const { draft } = live.current;
    let last = Date.now();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let down = false;
    let steps = draft.steps.length;
    let over = false;
    void keptOf(draft.id).load();

    const look = () => {
      clearTimeout(timer);
      if (over || now.current) return;
      const wait = waitFor({
        now: Date.now(),
        opened,
        last,
        later: later.current,
        busy: down || document.hidden || busy(),
      });
      // Busy without a touch (an AI at work, a drawer that is read): look again after a quiet while.
      if (wait === null) timer = setTimeout(look, 10_000);
      else if (wait > 0) timer = setTimeout(look, wait);
      else void come();
    };
    const come = async () => {
      const asked = last;
      const { page } = live.current;
      const ideas = await ideasOf(page, keptOf(draft.id).now().no, { shown: shown.current });
      for (const idea of ideas) {
        if (over || last !== asked || now.current) return;
        if (!inSight(live.current, idea)) continue;
        if (!(await stand(idea, false))) continue;
        // It may turn out to lie where nobody looks. Then it is let go before it is seen, and comes another time.
        await new Promise((ready) => setTimeout(ready, 60));
        if (now.current) return;
        shown.current = shown.current.filter((id) => id !== idea.id);
      }
      // Nothing for this spot: a scroll or a change brings the next try.
    };
    const act = (event: Event) => {
      if (event.type === 'pointerdown') down = true;
      if (event.type === 'pointerup') down = false;
      last = Date.now();
      look();
    };
    const lift = () => {
      down = false;
    };
    again.current = () => {
      last = Date.now();
      look();
    };
    const off = draft.on(() => {
      const step = draft.steps.at(-1);
      if (draft.steps.length === steps) return;
      steps = draft.steps.length;
      if (step?.by.who === 'hand') later.current = 0;
      now.current = null;
      setStanding(null);
      again.current();
    });
    for (const name of ACTS) window.addEventListener(name, act, { passive: true, capture: true });
    window.addEventListener('pointercancel', lift, { capture: true });
    look();
    return () => {
      over = true;
      clearTimeout(timer);
      off();
      for (const name of ACTS) window.removeEventListener(name, act, { capture: true });
      window.removeEventListener('pointercancel', lift, { capture: true });
    };
  }, [live, busy, opened, stand]);

  return useMemo(() => ({ standing, stand, leave }), [standing, stand, leave]);
}

/** Whether what an idea is about lies where one looks. An idea about the whole page is always at hand. */
function inSight({ sheet, page }: Desk, { on }: Idea): boolean {
  const root = sheet();
  if (!root) return false;
  const ids = on.thing
    ? [on.thing]
    : on.list
      ? touchedBy(page, { ops: [{ do: 'set', at: `lists/${on.list}/name`, to: '' }] }).things
      : [];
  const nodes = [
    ...ids.map((id) => root.querySelector(`[data-thing="${id}"]`)),
    ...(on.band && ids.length === 0 ? [root.querySelector(`[data-band="${on.band}"]`)] : []),
  ].filter((node) => node !== null);
  if (nodes.length === 0) return !on.thing && !on.band;
  return nodes.some((node) => {
    const rect = node.getBoundingClientRect();
    return rect.top < window.innerHeight * 0.75 && rect.bottom > window.innerHeight * 0.2;
  });
}
