'use client';

import type { Json } from '@hrizzup/page';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button.tsx';
import { toast } from '@/components/ui/toast.ts';
import { says } from '@/content/words/studio.ts';
import { ideas as words } from '@/content/words/studio-ideas.ts';
import { touchedBy } from '../ai/turns.ts';
import { useDesk } from '../desk.ts';
import { type Places, places, slide } from '../slide.ts';
import { Answer } from './answer.tsx';
import './ghost.css';
import styles from './ideas.module.css';
import { broughtBy } from './ideas-of.ts';
import { keptOf } from './kept.ts';
import type { Guide, Standing } from './use-guide.ts';

/**
 * An idea where it would be: the thing itself, faint, with a dashed line round it, and under it what it is and three answers. The page
 * makes room for it as it would for the real thing, so whoever says yes sees nothing move.
 */
export function OnPage({
  stage,
  standing,
  guide,
}: {
  stage: React.RefObject<HTMLDivElement | null>;
  standing: Standing;
  guide: Guide;
}) {
  const desk = useDesk();
  const { idea, asked, ops, value } = standing;
  const line = useRef<HTMLDivElement>(null);
  const [wait, setWait] = useState(false);
  const [over, setOver] = useState(false);
  const missing = Boolean(idea.asks) && value === undefined;
  const { sheet, step, draft } = desk;

  useGhosts(standing);
  // It is measured from the page, like the line round what is chosen.
  useLayoutEffect(() => {
    const root = stage.current;
    const node = line.current;
    if (!root || !node) return;
    const lay = () => {
      const rect = around(ghosts(root, standing));
      const zero = root.getBoundingClientRect();
      if (!rect) return;
      node.style.left = `${rect.left - zero.left}px`;
      node.style.top = `${rect.top - zero.top}px`;
      node.style.width = `${rect.right - rect.left}px`;
      node.style.height = `${rect.bottom - rect.top}px`;
      const card = node.firstElementChild as HTMLElement;
      node.style.setProperty('--high', `${card.offsetHeight}px`);
    };
    lay();
    const watch = new ResizeObserver(lay);
    watch.observe(root);
    if (node.firstElementChild) watch.observe(node.firstElementChild);
    return () => watch.disconnect();
  });
  // By itself it comes only where somebody looks; picked from the four, the page goes there.
  const first = useRef(true);
  useLayoutEffect(() => {
    if (!first.current) return;
    first.current = false;
    const root = stage.current;
    const rect = root && around(ghosts(root, standing));
    if (!rect) return guide.leave('gone');
    const [top, low] = [64, window.innerHeight - 90];
    const seen = Math.min(rect.bottom, low) - Math.max(rect.top, top);
    const high = line.current?.firstElementChild?.clientHeight ?? 0;
    // Low on the screen its words stand above it, so that they never cover what they are about.
    const over = rect.bottom + high + 24 > low && rect.top - high - 24 > top;
    if (seen >= Math.min((rect.bottom - rect.top) * 0.6, 60)) return setOver(over);
    if (!asked) return guide.leave('gone');
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollBy({ top: rect.top - 96, behavior: calm ? 'auto' : 'smooth' });
  }, [standing, asked, guide, stage]);

  const { leave } = guide;
  // A finger anywhere else means: not now. What it touched stays under it while the page closes up again.
  useEffect(() => {
    const away = (event: PointerEvent) => {
      const at = event.target instanceof Element ? event.target : null;
      if (!at || line.current?.contains(at) || at.closest('dialog, [data-aside="bar"]')) return;
      const kept = at.closest('[data-thing], [data-band]');
      const was = kept?.getBoundingClientRect().top;
      leave('later');
      requestAnimationFrame(() => {
        if (was === undefined || !kept?.isConnected) return;
        const by = kept.getBoundingClientRect().top - was;
        if (Math.abs(by) > 1) window.scrollBy(0, by);
      });
    };
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') leave('later');
    };
    window.addEventListener('pointerdown', away, { capture: true });
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('pointerdown', away, { capture: true });
      window.removeEventListener('keydown', key);
    };
  }, [leave]);

  const put = () => {
    if (missing || ops.length === 0) return;
    // The page already looks like this: the step only makes it true.
    step({ ops, says: standing.says }, { now: true, idea: true });
    const ref = draft.steps.at(-1)?.ref;
    // What came from the library is held at once: its own words are the next thing to change.
    const [brought] = broughtBy(standing.of, standing.page);
    if (brought) desk.choose({ sort: 'thing', id: brought.id });
    toast({
      says: idea.asks ? words.tells(idea.asks.tells) : `${standing.says}.`,
      act: {
        says: idea.asks ? words.crossOut : says.undo,
        do: () => (ref ? draft.undo(ref) : draft.undo()),
      },
    });
  };
  const go = (never: boolean) => {
    const at = sheet();
    const before: Places | null = at ? places(at) : null;
    if (never) {
      keptOf(draft.id).no(idea.id);
      toast({ says: words.neverSays });
    }
    leave(never ? 'never' : 'later');
    requestAnimationFrame(() => at && before && slide(at, before));
  };
  const answer = async (to: Json | undefined) => {
    await guide.stand(idea, asked, to);
  };

  return (
    <div ref={line} className={styles.ghost} data-aside="idea" data-over={over ? '' : undefined}>
      <section className={styles.card} data-own="" aria-label={words.here}>
        <p role="status">{idea.says}</p>
        {idea.asks && <Answer asks={idea.asks} change={(to) => void answer(to)} busy={setWait} />}
        <div>
          <Button kind="main" disabled={missing} wait={wait} onClick={put}>
            {words.put}
          </Button>
          <Button onClick={() => go(false)}>{words.later}</Button>
          <Button kind="quiet" onClick={() => go(true)}>
            {words.never}
          </Button>
        </div>
      </section>
    </div>
  );
}

/** What an idea changes, as it stands on the page now: new things and moved ones, or a whole part that lies differently. */
function ghosts(root: HTMLElement, { ops, page, idea }: Standing): Element[] {
  const { things, bands } = touchedBy(page, { ops });
  const fresh = ops.flatMap((op) => (op.do === 'add' && op.in === 'bands' ? [op.one.id] : []));
  const pick = (sort: 'thing' | 'band', ids: readonly string[]) =>
    ids.flatMap((id) => root.querySelector(`[data-page="sheet"] [data-${sort}="${id}"]`) ?? []);
  for (const found of [
    pick('band', fresh),
    pick('thing', things),
    pick('band', bands),
    pick('thing', idea.on.thing ? [idea.on.thing] : []),
    pick('band', idea.on.band ? [idea.on.band] : []),
  ])
    if (found.length > 0) return found;
  return [];
}

function around(nodes: readonly Element[]) {
  const rects = nodes.map((node) => node.getBoundingClientRect()).filter((rect) => rect.height > 0);
  if (rects.length === 0) return null;
  return {
    left: Math.min(...rects.map((rect) => rect.left)),
    top: Math.min(...rects.map((rect) => rect.top)),
    right: Math.max(...rects.map((rect) => rect.right)),
    bottom: Math.max(...rects.map((rect) => rect.bottom)),
  };
}

/** Makes them faint. The page itself knows nothing of ideas: the mark is put on what it drew, and taken off again. */
function useGhosts(standing: Standing) {
  const { sheet } = useDesk();
  useLayoutEffect(() => {
    const root = sheet()?.parentElement;
    const nodes = root ? ghosts(root, standing) : [];
    for (const node of nodes) node.setAttribute('data-ghost', '');
    return () => {
      for (const node of nodes) node.removeAttribute('data-ghost');
    };
  });
}
