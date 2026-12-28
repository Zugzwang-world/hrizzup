'use client';

import { bandsOf, thingsOf } from '@hrizzup/page';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { says } from '@/content/words/studio.ts';
import { keyWords } from '@/content/words/studio-keys.ts';
import { type Act, copy, nudge, takeOff } from './acts.ts';
import { called } from './called.ts';
import { goesOn, useDesk } from './desk.ts';
import { withGrip } from './grip.ts';
import styles from './keys.module.css';
import { type Named, named } from './links/names.ts';
import { boxOn, placeLoose, sheetOf } from './loose.ts';
import { thingOf } from './thing.ts';
import type { Typing } from './typing.ts';

/** How far a loose thing goes with one press, in its sheet's units. */
const LOOSE = 12;
const OWN_KEYS = 'a, button, input, textarea, select, summary, dialog, [data-typing]';
const INSIDE =
  'a[href], button, input, select, textarea, audio, video, iframe, summary, [tabindex]';

/**
 * The page without a finger. Tab goes from thing to thing in the order one reads them, Enter does what a second tap does, Space goes
 * to the few words under the thing, Alt with an arrow moves it. What happened is said out loud, and the focus stays with the thing.
 *
 * It comes with the first touch or key, and only marks the page that is already there.
 */
export function Keys({
  stage,
  typing,
}: {
  stage: React.RefObject<HTMLDivElement | null>;
  typing: React.RefObject<Typing | null>;
}) {
  const desk = useDesk();
  const live = useRef(desk);
  live.current = desk;
  const how = useId();
  /** The thing the keyboard is at. Nothing while a finger or a mouse does the work. */
  const at = useRef<string | null>(null);
  /** Set when it goes on to another one, though the one it was at may still be there. */
  const goes = useRef(false);
  const [told, setTold] = useState('');

  // The page is drawn again with every step, and a new thing knows nothing of all this.
  useLayoutEffect(() => {
    const root = stage.current;
    if (!root) return;
    for (const one of root.querySelectorAll<HTMLElement>('[data-thing]')) {
      const thing = thingOf(desk.page, one.dataset.thing as string);
      if (!thing) continue;
      set(one, 'tabindex', '0');
      set(one, 'role', 'group');
      set(one, 'aria-label', nameOf(named(desk.page, thing)));
      set(one, 'aria-describedby', how);
      for (const inside of one.querySelectorAll(INSIDE)) {
        if (!inside.closest('[data-own]')) set(inside, 'tabindex', '-1');
      }
    }
    for (const one of root.querySelectorAll('[data-field="name"], [data-field="line"]')) {
      if (one.closest('[data-thing]')) continue;
      set(one, 'tabindex', '0');
      set(one, 'aria-describedby', how);
    }
  });

  // Whatever had the focus was drawn anew or has gone: it goes back to the thing it was at.
  useEffect(() => {
    if (!at.current || desk.open || typing.current) return;
    const id = at.current;
    const later = setTimeout(() => {
      const lost = document.activeElement === document.body || !document.activeElement;
      if (at.current !== id || !(lost || goes.current)) return;
      goes.current = false;
      // A whole part was chosen: its own few words are where one goes on.
      const isPart = live.current.chosen?.sort === 'band';
      (isPart ? wordsOf(stage.current) : cellOf(stage.current, id))?.focus();
    });
    return () => clearTimeout(later);
  });

  useEffect(() => {
    const root = stage.current;
    if (!root) return;
    const over = new AbortController();
    const { signal } = over;

    const came = (event: FocusEvent) => {
      const cell = event.target instanceof HTMLElement ? event.target : null;
      const id = cell?.dataset.thing;
      if (!cell || !id || !cell.matches(':focus-visible')) return;
      at.current = id;
      const { chosen, choose } = live.current;
      if (chosen?.id !== id) choose({ sort: 'thing', id });
    };
    root.addEventListener('focusin', came, { signal });
    window.addEventListener('pointerdown', () => (at.current = null), { capture: true, signal });

    /** Out of the words and back to the thing they belong to. */
    const written = (event: KeyboardEvent) => {
      const field = event.target instanceof HTMLElement ? event.target : null;
      if (!field?.matches('[data-typing]')) return;
      const ends =
        event.key === 'Escape' || (event.key === 'Enter' && !field.hasAttribute('aria-multiline'));
      if (!ends || event.isComposing) return;
      const id = field.closest<HTMLElement>('[data-thing]')?.dataset.thing;
      setTimeout(() => (id ? cellOf(root, id) : field)?.focus());
    };
    root.addEventListener('keydown', written, { capture: true, signal });

    /** The few words are one row: the arrows go along it, Escape goes back to the thing. */
    const along = (event: KeyboardEvent) => {
      const on = event.target instanceof HTMLElement ? event.target : null;
      const words = on?.closest('[role="toolbar"]');
      if (!on || !words) return;
      const by = event.altKey ? undefined : BY[event.key];
      if (by) {
        event.preventDefault();
        const all = [...words.querySelectorAll<HTMLElement>('button:not(:disabled)')];
        all[(all.indexOf(on) + by + all.length) % all.length]?.focus();
      } else if (event.key === 'Escape' && at.current) {
        event.stopPropagation();
        cellOf(root, at.current)?.focus();
      }
    };
    root.addEventListener('keydown', along, { signal });

    const tell = (act: Act, more = '') => {
      if (act.ops.length > 0) setTold(more ? `${act.says}. ${more}` : act.says);
    };

    const key = (event: KeyboardEvent) => {
      const on = event.target instanceof HTMLElement ? event.target : null;
      // A button or a link has its own use for a key.
      if (on?.closest(OWN_KEYS)) return;
      const desk = live.current;
      // What stands there now may only be tried on: words written into it would go with it.
      if (event.key === 'Enter' && goesOn(desk.open?.what)) return;
      const { chosen, page, step } = desk;

      const field = on?.dataset.field;
      if (event.key === 'Enter' && on && (field === 'name' || field === 'line')) {
        event.preventDefault();
        const end = on.getBoundingClientRect();
        withGrip((one) => one.writeName(desk, typing, on, end.right - 1, end.bottom - 2));
        return;
      }

      const thing = chosen?.sort === 'thing' ? thingOf(page, chosen.id) : undefined;
      if (!thing) return;
      const strong = event.metaKey || event.ctrlKey;
      const by = BY[event.key];
      if (event.key === 'Delete' || event.key === 'Backspace') {
        event.preventDefault();
        const act = takeOff(page, thing.id);
        const next = at.current && beside(desk, thing.id);
        desk.choose(null);
        at.current = next || null;
        goes.current = Boolean(next);
        step(act, { glide: true, undo: says.offed });
      } else if (strong && event.key.toLowerCase() === 'd') {
        event.preventDefault();
        const act = copy(page, thing.id);
        step(act, { glide: true });
        tell(act);
        if (!act.id) return;
        desk.choose({ sort: 'thing', id: act.id });
        if (!at.current) return;
        at.current = act.id;
        goes.current = true;
      } else if (event.key === 'Enter' && !strong) {
        event.preventDefault();
        const words = cellOf(root, thing.id)?.querySelector<HTMLElement>('[data-field]');
        withGrip((one) => {
          if (event.shiftKey || !words || !one.writeAt(desk, typing, thing, words)) {
            desk.setOpen({ what: 'change' });
          }
        });
      } else if (event.key === ' ' && on?.dataset.thing) {
        event.preventDefault();
        wordsOf(root)?.focus();
      } else if (event.altKey && by) {
        event.preventDefault();
        const act = thing.at ? slid(desk, thing.id, event.key) : nudge(page, thing, by);
        step(act, { glide: true });
        if (thing.at) return tell(act);
        const order = orderOf(desk);
        const place = order.indexOf(thing.id) + by;
        const now = Math.min(Math.max(place, 0), order.length - 1) + 1;
        tell(act, keyWords.place(now, order.length));
      }
    };
    window.addEventListener('keydown', key, { signal });
    return () => over.abort();
  }, [stage, typing]);

  return (
    <>
      <button
        type="button"
        className={styles.list}
        data-own=""
        onClick={() => desk.setOpen({ what: 'all' })}
      >
        {says.all}
      </button>
      <p id={how} hidden>
        {keyWords.how}
      </p>
      <p className={styles.told} role="status">
        {told}
      </p>
    </>
  );
}

const BY: Readonly<Record<string, -1 | 1 | undefined>> = {
  ArrowUp: -1,
  ArrowLeft: -1,
  ArrowDown: 1,
  ArrowRight: 1,
};

const set = (node: Element, name: string, to: string) => {
  if (node.getAttribute(name) !== to) node.setAttribute(name, to);
};

const cellOf = (root: ParentNode | null, id: string) =>
  root?.querySelector<HTMLElement>(`[data-thing="${id}"]`) ?? null;

/** The first of the few words under what is chosen. */
const wordsOf = (root: ParentNode | null) =>
  root?.querySelector<HTMLElement>('[role="toolbar"] button:not(:disabled)') ?? null;

/** "Words: Open from nine": what it is, and how it begins. */
const nameOf = ({ sort, name }: Named) => (name === sort ? sort : `${sort}: ${name}`);

type Desk = ReturnType<typeof useDesk>;

/** Every thing of this page in the order one reads them. */
const orderOf = ({ page, room }: Desk) =>
  bandsOf(page, room).flatMap((band) => thingsOf(page, band.id).map((one) => one.id));

/** Where the focus goes when a thing leaves: to the one after it, or before it when it was the last. */
function beside(desk: Desk, id: string): string | undefined {
  const order = orderOf(desk);
  const now = order.indexOf(id);
  return order[now + 1] ?? order[now - 1];
}

/** A loose thing goes where the arrow points. */
function slid(desk: Desk, id: string, key: string): Act {
  const thing = thingOf(desk.page, id);
  const band = desk.sheet()?.querySelector<HTMLElement>(`[data-band="${thing?.band}"]`);
  const sheet = band && sheetOf(band);
  const box = sheet && thing && boxOn(thing, sheet.side);
  if (!box) return { ops: [], says: '' };
  const [x, y] = [
    { ArrowLeft: -LOOSE, ArrowRight: LOOSE }[key] ?? 0,
    { ArrowUp: -LOOSE, ArrowDown: LOOSE }[key] ?? 0,
  ];
  const to = { ...box, x: box.x + x, y: box.y + y };
  return placeLoose(desk.page, thing, sheet.side, to, `Moved ${called(thing)}`);
}
