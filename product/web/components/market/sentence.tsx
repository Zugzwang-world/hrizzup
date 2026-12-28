'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button.tsx';
import { Drawer } from '@/components/ui/drawer.tsx';
import { market, phrase, plainly } from '@/content/words/market.ts';
import styles from './market.module.css';
import { isWish, PARTS, type Part, type Wish } from './ware.ts';

/**
 * "Something to play with, about animals, funny, in red." The headline is the search: each part of it is a button that changes it.
 */
export function Sentence({
  wish,
  choices,
  onChange,
  small,
}: {
  wish: Wish;
  choices: Record<Part, readonly string[]>;
  onChange: (wish: Wish) => void;
  small: boolean;
}) {
  const [asks, setAsks] = useState<Part>('job');
  const [open, setOpen] = useState(false);
  const choose = (word: string | null) => {
    const { [asks]: _, ...others } = wish;
    onChange(word ? { ...others, [asks]: word } : others);
    setOpen(false);
  };
  const Title = small ? 'h3' : 'h1';
  return (
    <div className={styles.ask} data-small={small || undefined}>
      <Title className={styles.sentence}>
        {market.something}
        {PARTS.map((part, at) => {
          const word = wish[part];
          const says = word ? phrase(part, word) : market.any[part];
          return (
            <span key={part}>
              {' '}
              <button
                type="button"
                aria-haspopup="dialog"
                aria-label={market.change(says)}
                data-chosen={word ? true : undefined}
                onClick={() => {
                  setAsks(part);
                  setOpen(true);
                }}
              >
                {says}
                <span aria-hidden="true">{at < PARTS.length - 1 ? ',' : '.'}</span>
              </button>
            </span>
          );
        })}
      </Title>
      {isWish(wish) ? (
        <Button kind="quiet" onClick={() => onChange({})}>
          {market.again}
        </Button>
      ) : (
        !small && <p>{market.says}</p>
      )}
      <Drawer open={open} onClose={() => setOpen(false)} title={market.ask[asks]} tall="half">
        <ul className={styles.words} data-part={asks}>
          {[null, ...choices[asks]].map((word) => (
            <li key={word ?? ''}>
              <button
                type="button"
                aria-pressed={(wish[asks] ?? null) === word}
                onClick={() => choose(word)}
              >
                {asks === 'colour' && (
                  <span className={styles.swatch} data-colour={word ?? 'any'} aria-hidden="true" />
                )}
                {word
                  ? plainly(asks, word)
                  : market.any[asks].charAt(0).toUpperCase() + market.any[asks].slice(1)}
              </button>
            </li>
          ))}
        </ul>
      </Drawer>
    </div>
  );
}
