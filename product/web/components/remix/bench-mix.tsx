'use client';

import type { Page } from '@hrizzup/page';
import { applied, type Move } from '@hrizzup/remix';
import { useState } from 'react';
import { Sheet } from '@/components/sheet/index.tsx';
import { Button } from '@/components/ui/button.tsx';
import { Screen } from '@/components/ui/screen.tsx';
import { Tabs } from '@/components/ui/tabs.tsx';
import styles from './bench.module.css';
import { FILES, START } from './bench-page.ts';
import { Deck } from './deck.tsx';
import { Four } from './four.tsx';
import { Pour } from './pour.tsx';
import { Take } from './take.tsx';

const THEIRS: Page = {
  ...START,
  look: {
    ...START.look,
    ground: { sort: 'wood', is: 'oak' },
    colours: ['#11151f', '#1a2130', '#f3efe6', '#f2a33a', '#d8443c'],
    text: 'mono',
    tie: 'pin',
  },
};

const HILL = 't_hill0000';

/** Four varied ways to be, pouring one thing into another, and taking one thing only, on a small page of its own. */
export function Mix() {
  const [page, setPage] = useState(START);
  const [tried, setTried] = useState<Move | null>(null);
  const [on, setOn] = useState<string>();
  const [did, setDid] = useState<readonly string[]>([]);
  const step = (move: Move) => {
    setTried(null);
    setPage((was) => applied(was, move.ops));
    setDid((was) => [...was, move.says]);
  };
  const both = { page, step, files: FILES };
  const hill = page.things.some((one) => one.id === HILL);
  return (
    <div className={styles.try}>
      {/* biome-ignore lint/a11y/useKeyWithClickEvents lint/a11y/noStaticElementInteractions: the builder chooses things by keys too; here every place is also in the drawer */}
      <div
        className={styles.sheet}
        onClick={({ target }) => {
          const it = (target as HTMLElement).closest('[data-thing]');
          setOn(it?.getAttribute('data-thing') ?? undefined);
        }}
      >
        <Sheet page={tried ? applied(page, tried.ops) : page} files={FILES} mode="edit" />
      </div>
      <Screen className={styles.drawer ?? ''}>
        <Tabs
          label="How it could go on"
          items={[
            { id: 'pour', says: 'Pour', body: <Pour {...both} on={on} show={setTried} /> },
            { id: 'thing', says: 'This list', body: <Four {...both} what="t_list0000" /> },
            { id: 'page', says: 'The page', body: <Four {...both} what="page" /> },
            { id: 'deck', says: 'Cards', body: <Deck {...both} show={setTried} seed="bench" /> },
            {
              id: 'take',
              says: 'One thing',
              body: <Take theirs={THEIRS} mine={page} step={step} files={FILES} />,
            },
          ]}
        />
        <p className={styles.steps}>
          Steps kept: <span data-testid="mix-steps">{did.length}</span>{' '}
          <span data-testid="mix-last">{did.at(-1)}</span>
        </p>
        <p className={styles.steps}>
          From somewhere else, such as another tab or their own AI:{' '}
          <Button
            kind="quiet"
            onClick={() => setPage((was) => ({ ...was, name: 'Changed Elsewhere' }))}
          >
            Another name
          </Button>
          <Button
            kind="quiet"
            onClick={() =>
              setPage((was) => ({
                ...was,
                things: hill
                  ? was.things.filter((one) => one.id !== HILL)
                  : [...was.things, ...START.things.filter((one) => one.id === HILL)],
              }))
            }
          >
            {hill ? 'Without the hill' : 'With the hill again'}
          </Button>
        </p>
      </Screen>
    </div>
  );
}
