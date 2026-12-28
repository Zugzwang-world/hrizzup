'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button.tsx';
import { toast } from '@/components/ui/toast.ts';
import { says } from '@/content/words/studio.ts';
import type { Start } from '../open.ts';
import { beginAgain } from './here.ts';
import { trialId } from './ids.ts';
import { Poster } from './poster.tsx';
import styles from './try.module.css';

const words = says.trial;

/** Pages to try things on, each as it begins. What was changed on one of them is still there. */
export function Choose({ pages }: { pages: readonly { which: string; start: Start }[] }) {
  const [wait, setWait] = useState(false);
  return (
    <div className={styles.all}>
      <header>
        <h1>{words.title}</h1>
        <p>{words.says}</p>
      </header>
      <ul>
        {pages.map(({ which, start: { page, files } }) => (
          <li key={which}>
            <Poster page={page} files={files} />
            <a href={`/studio/try/${which}`} dir="auto">
              {page.things.length > 0 ? page.name : words.empty}
            </a>
            <small>{page.line || words.emptySays}</small>
          </li>
        ))}
      </ul>
      <Button
        kind="quiet"
        wait={wait}
        onClick={async () => {
          setWait(true);
          await Promise.all(pages.map(({ which, start }) => beginAgain(trialId(which), start)));
          setWait(false);
          toast({ says: words.forgotten });
        }}
      >
        {words.forget}
      </Button>
    </div>
  );
}
