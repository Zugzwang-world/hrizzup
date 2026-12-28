'use client';

import type { Page } from '@hrizzup/page';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Button } from '@/components/ui/button.tsx';
import { Icon } from '@/components/ui/icons.tsx';
import { Empty, Wait } from '@/components/ui/states.tsx';
import { says } from '@/content/words/studio.ts';
import { ideas as words } from '@/content/words/studio-ideas.ts';
import { touchedBy } from '../ai/turns.ts';
import { useDesk } from '../desk.ts';
import styles from './ideas.module.css';
import { carryOut, type Idea, ideasOf, isSeen, meanwhile, type Shown } from './ideas-of.ts';
import { keptOf } from './kept.ts';
import { Knows } from './knows.tsx';
import { Near } from './near.tsx';

/** `part`: the part of the page it changes, and the thing in it that one should see. */
type Drawn = { idea: Idea; part: { page: Page; at: string | undefined } | null };

/** Four ideas that differ, each as a small picture of what would come of it. A tap lets one stand on the page. */
export function Ideas({ about }: { about?: string }) {
  const { page, draft, files, setOpen, tryOn } = useDesk();
  const store = keptOf(draft.id);
  const { no } = useSyncExternalStore(store.listen, store.now, store.now);
  const [four, setFour] = useState<readonly Drawn[] | null>(null);
  const [knows, setKnows] = useState(false);
  const shown = useRef<string[]>([]);

  const load = useCallback(async () => {
    const ask = (how: { about?: string; shown?: readonly string[] }) => ideasOf(page, no, how);
    let next = await ask({ ...(about ? { about } : {}), shown: shown.current });
    // Too few about one thing: the rest is for the page. All seen once: they come round again.
    if (next.length < 4) {
      const seen = new Set([...shown.current, ...next.map((one) => one.id)]);
      next = [...next, ...(await ask({ shown: [...seen] }))].slice(0, 4);
    }
    if (next.length === 0 && shown.current.length > 0) {
      shown.current = [];
      next = await ask({});
    }
    shown.current = [...shown.current, ...next.map((one) => one.id)];
    setFour(
      await Promise.all(
        next.map(async (idea) => ({
          idea,
          part: partOf(await carryOut(idea, page, meanwhile(idea)), page, idea),
        })),
      ),
    );
  }, [page, no, about]);
  useEffect(() => {
    void store.load();
    void load();
  }, [load, store]);

  if (knows) return <Knows back={() => setKnows(false)} />;
  return (
    <div className={styles.all}>
      {!four ? (
        <Wait says={says.wait} />
      ) : four.length === 0 ? (
        <Empty title={words.none} says={words.noneSays} />
      ) : (
        <ul className={styles.four}>
          {four.map(({ idea, part }) => (
            <li key={idea.id}>
              <div className={styles.picture} aria-hidden="true">
                {part ? (
                  <Near page={part.page} files={files} at={part.at} />
                ) : (
                  <Icon name="ideas" size={32} />
                )}
              </div>
              <button
                type="button"
                onClick={async () => {
                  setOpen(null);
                  if (!(await tryOn(idea))) void load();
                }}
              >
                <b>{idea.says}</b>
                <small>{idea.why}</small>
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className={styles.foot}>
        {four && four.length > 0 && <Button onClick={() => void load()}>{words.others}</Button>}
        <Button kind="quiet" onClick={() => setKnows(true)}>
          {words.knows.title}
        </Button>
      </div>
    </div>
  );
}

/** Only the part of the page an idea would change, drawn small; without an answer yet, the part it is about as it is now. */
function partOf(shown: Shown | null, now: Page, { on }: Idea): Drawn['part'] {
  if (!shown && !on.thing && !on.band) return null;
  const page = shown?.page ?? now;
  const { things, bands } = touchedBy(page, { ops: shown?.ops ?? [] });
  const about = on.thing ? [on.thing] : [];
  const at = page.things.find((one) => (things.length > 0 ? things : about).includes(one.id));
  const id = at?.band ?? bands[0] ?? on.band;
  const band = page.bands.find((one) => one.id === id) ?? page.bands[0];
  if (!band) return null;
  const there = page.things.filter((one) => one.band === band.id);
  if (!(at ? [at] : there).some((one) => isSeen(page, one))) return null;
  return {
    at: at?.id,
    page: {
      ...page,
      rooms: [],
      bands: [{ ...band, room: '' }],
      things: there,
    },
  };
}
