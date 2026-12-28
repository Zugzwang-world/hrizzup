'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button.tsx';
import { Empty, Failed, Wait } from '@/components/ui/states.tsx';
import { toast } from '@/components/ui/toast.ts';
import { says } from '@/content/words/studio.ts';
import { goingWords } from '@/content/words/studio-going.ts';
import { ask, type Version } from '../calls.ts';
import { dayOf } from '../days.ts';
import { FirstLook } from '../links/small-page.tsx';
import type { Standing } from '../open.ts';
import styles from './publish.module.css';

const words = goingWords.going;

/** The last twenty times the page went live, as small pictures. Bringing one back changes the draft; going live stays a press. */
export function Versions({ draft, back }: { draft: Standing; back: () => void }) {
  const { id } = draft;
  const [all, setAll] = useState<readonly Version[] | null | 'lost'>(null);
  const [wait, setWait] = useState<number | null>(null);
  useEffect(() => {
    void ask('page.versions', { id }).then((answer) =>
      setAll(answer.ok ? answer.versions : 'lost'),
    );
  }, [id]);
  if (all === null) return <Wait says={says.wait} />;
  if (all === 'lost') return <Failed happened={says.lost} />;
  if (all.length === 0) return <Empty title={words.noOlder} />;
  return (
    <ul className={styles.versions}>
      {all.map((one) => (
        <li key={one.v}>
          <FirstLook page={one.page} files={one.files} />
          <p>
            <b>{dayOf(one.at)}</b>
            {one.says && <span>{one.says}</span>}
            {one.live ? (
              <small>{words.liveNow}</small>
            ) : (
              <Button
                wait={wait === one.v}
                onClick={async () => {
                  setWait(one.v);
                  await draft.sync();
                  const answer = await ask('page.back', { id, base: draft.rev, v: one.v });
                  if (answer.ok) await draft.sync();
                  setWait(null);
                  if (answer.ok) {
                    toast({ says: words.brought });
                    back();
                  } else toast({ says: answer.says || says.lost, kind: 'wrong' });
                }}
              >
                {words.bring}
              </Button>
            )}
          </p>
        </li>
      ))}
    </ul>
  );
}
