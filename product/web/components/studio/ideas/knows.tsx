'use client';

import type { Taste } from '@hrizzup/brain';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Button } from '@/components/ui/button.tsx';
import { Tag } from '@/components/ui/tag.tsx';
import { toast } from '@/components/ui/toast.ts';
import { says } from '@/content/words/studio.ts';
import { ideas } from '@/content/words/studio-ideas.ts';
import { useDesk } from '../desk.ts';
import styles from './ideas.module.css';
import { toldOf } from './ideas-of.ts';
import { keptOf } from './kept.ts';
import { Learn } from './learn.tsx';

const words = ideas.knows;

/** Every line that is believed about whoever the page is about, each to cross out. */
export function Knows({ back }: { back: () => void }) {
  const { page, draft } = useDesk();
  const store = keptOf(draft.id);
  const { no } = useSyncExternalStore(store.listen, store.now, store.now);
  const [told, setTold] = useState<Taste['told'] | null>(null);
  useEffect(() => {
    let here = true;
    void toldOf(page, no).then((lines) => here && setTold(lines));
    return () => {
      here = false;
    };
  }, [page, no]);
  return (
    <div className={styles.all}>
      <h3>{words.title}</h3>
      <p>{told?.length === 0 ? words.nothing : words.says}</p>
      {told && told.length > 0 && (
        <ul className={styles.told}>
          {told.map(({ line }) => (
            <li key={line}>
              <Tag
                removeSays={words.off(line)}
                onRemove={() => {
                  store.no(line);
                  toast({
                    says: words.offed,
                    act: { says: says.undo, do: () => store.no(line, true) },
                  });
                }}
              >
                {line}
              </Tag>
            </li>
          ))}
        </ul>
      )}
      <Learn id={draft.id} />
      <div>
        <Button onClick={back}>{ideas.title}</Button>
      </div>
    </div>
  );
}
