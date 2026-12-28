'use client';

import { bandsOf, type Thing, thingsOf } from '@hrizzup/page';
import { Button } from '@/components/ui/button.tsx';
import { says } from '@/content/words/studio.ts';
import { linkWords } from '@/content/words/studio-links.ts';
import { copy, hide, stack, takeOff, toRoom } from './acts.ts';
import { calledUp } from './called.ts';
import { useDesk } from './desk.ts';
import styles from './drawers.module.css';

/** What can be done with a thing besides changing it. */
export function More({ thing }: { thing: Thing }) {
  const { page, room, step, setOpen, choose, sheet } = useDesk();
  const done = (does: () => void) => () => {
    setOpen(null);
    does();
  };
  const rooms = [{ id: '', name: says.front }, ...page.rooms].filter((one) => one.id !== room);
  return (
    <div className={styles.lines}>
      <button
        type="button"
        onClick={done(() => {
          const act = copy(page, thing.id);
          step(act, { glide: true });
          if (act.id) choose({ sort: 'thing', id: act.id });
        })}
      >
        {says.copy}
      </button>
      {thing.at && (
        <>
          <button type="button" onClick={done(() => step(stack(page, thing.id, 'front')))}>
            {says.forward}
          </button>
          <button type="button" onClick={done(() => step(stack(page, thing.id, 'behind')))}>
            {says.behind}
          </button>
        </>
      )}
      {thing.is === 'own/ink' && (
        <button type="button" onClick={() => setOpen({ what: 'draw', id: thing.id })}>
          {says.draw.on}
        </button>
      )}
      <button type="button" onClick={() => setOpen({ what: 'who', things: [thing.id] })}>
        {linkWords.whoSees}
      </button>
      <button type="button" onClick={done(() => step(hide(page, thing.id)))}>
        {thing.hidden ? says.show : says.hide}
      </button>
      {page.rooms.length > 0 &&
        rooms.map((one) => (
          <button
            key={one.id}
            type="button"
            onClick={done(() => {
              choose(null);
              step(toRoom(page, thing.id, one.id), { glide: true, undo: says.moved(one.name) });
            })}
          >
            {says.to(one.name)}
          </button>
        ))}
      <button type="button" onClick={done(() => choose({ sort: 'band', id: thing.band }))}>
        {says.band.choose}
      </button>
      <button
        type="button"
        onClick={done(() => {
          choose(null);
          if (sheet()) step(takeOff(page, thing.id), { glide: true, undo: says.offed });
        })}
      >
        {says.off}
      </button>
    </div>
  );
}

/** The last ten things that were done, each with a way back. */
export function Steps() {
  const { draft } = useDesk();
  const undone = new Set(draft.steps.map((one) => one.undoes));
  const seen = new Set<string>();
  const last = [...draft.steps]
    .reverse()
    .filter((one) => {
      if (one.undoes !== undefined || undone.has(one.n)) return false;
      if (one.of && seen.has(one.of)) return false;
      if (one.of) seen.add(one.of);
      return true;
    })
    .slice(0, 10);
  if (last.length === 0) return <p>{says.steps.none}</p>;
  return (
    <ul className={styles.steps}>
      {last.map((one) => (
        <li key={one.ref}>
          <span>{one.by.name ? `${one.by.name}: ${one.says}` : one.says}</span>
          <Button kind="quiet" onClick={() => draft.undo(one.ref, { whole: true })}>
            {says.steps.back}
          </Button>
        </li>
      ))}
    </ul>
  );
}

/** Every thing by name, for whoever can't or doesn't want to look for it with a finger. */
export function All() {
  const { page, room, choose, setOpen } = useDesk();
  return (
    <ol className={styles.all}>
      {bandsOf(page, room).flatMap((band) =>
        thingsOf(page, band.id).map((thing) => (
          <li key={thing.id}>
            <button
              type="button"
              onClick={() => {
                choose({ sort: 'thing', id: thing.id });
                setOpen({ what: 'change' });
              }}
            >
              {calledUp(thing)}
            </button>
          </li>
        )),
      )}
    </ol>
  );
}
