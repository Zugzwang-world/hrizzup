'use client';

import { type ReactNode, useDeferredValue, useId, useState } from 'react';
import { Button } from '@/components/ui/button.tsx';
import { Field } from '@/components/ui/field.tsx';
import { front } from '@/content/words/front.ts';
import styles from './wall.module.css';

const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

/** The windows of part two, and the field that narrows them down by a name, a trade or a town. */
export function Find({
  head,
  windows,
}: {
  head: ReactNode;
  windows: readonly { id: string; words: string; span: number; window: ReactNode }[];
}) {
  const [text, setText] = useState('');
  const wanted = useDeferredValue(plain(text).split(/\s+/).filter(Boolean));
  const found = windows.filter(({ words }) => wanted.every((word) => plain(words).includes(word)));
  const result = useId();
  return (
    <>
      <header className={styles.head}>
        {head}
        <search className={styles.find}>
          <Field
            label={front.here.find}
            type="search"
            value={text}
            onChange={(event) => setText(event.target.value)}
            aria-controls={result}
            autoComplete="off"
          />
        </search>
      </header>
      <div className={styles.wall} id={result}>
        {found.map(({ id, span, window }) => (
          <article
            key={id}
            style={{ '--front-span': wanted.length > 0 ? 6 : span } as React.CSSProperties}
          >
            {window}
          </article>
        ))}
      </div>
      <div role="status" className={styles.none}>
        {found.length === 0 && (
          <>
            <p>{front.here.none}</p>
            <Button href="/start">{front.here.first}</Button>
          </>
        )}
      </div>
    </>
  );
}
