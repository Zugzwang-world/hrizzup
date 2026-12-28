'use client';

import { useDeferredValue, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button.tsx';
import { Field } from '@/components/ui/field.tsx';
import { goingWords } from '@/content/words/studio-going.ts';
import { ask } from '../calls.ts';
import styles from './publish.module.css';

const words = goingWords.going;

/** Choosing an address: whether it is free is said while it is typed, and three near ones when it isn't. */
export function AddressField({
  label,
  host,
  name,
  setName,
  say,
}: {
  label: string;
  /** The site's own name in front of it: `hrizzup.com`. */
  host: string;
  name: string;
  setName: (name: string) => void;
  /** Whether it is free; null while nobody knows. */
  say: (free: boolean | null) => void;
}) {
  const { free, near } = useFree(name);
  useEffect(() => say(free), [free, say]);
  return (
    <>
      <Field
        label={label}
        before={`${host}/`}
        value={name}
        maxLength={30}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        help={free === null ? words.addressHelp : free ? words.free : undefined}
        wrong={free === false ? words.taken : undefined}
        onChange={(event) => setName(asTyped(event.target.value))}
      />
      {near.length > 0 && (
        <div className={styles.near}>
          {near.map((one) => (
            <Button key={one} onClick={() => setName(one)}>
              {one}
            </Button>
          ))}
        </div>
      )}
    </>
  );
}

/** The first address offered for a name: what can be typed of it, without its accents. Empty when that is too little. */
export function addressFor(name: string): string {
  const plain = asTyped(
    name
      .normalize('NFKD')
      .replace(/\p{M}/gu, '')
      .replace(/[^a-z0-9]+/gi, ' '),
  );
  const cut = plain.slice(0, 30).replace(/_+$/, '');
  return cut.length < 3 ? '' : cut;
}

/** An address has small letters, digits and single underscores, nothing else. */
const asTyped = (text: string) =>
  text
    .toLowerCase()
    .replace(/[\s_-]+/g, '_')
    .replace(/[^a-z0-9_]/g, '')
    .replace(/^_/, '');

/** Asked a moment after the last letter. */
function useFree(name: string): { free: boolean | null; near: readonly string[] } {
  const typed = useDeferredValue(name);
  const [now, setNow] = useState<{ name: string; free: boolean; near: string[] } | null>(null);
  useEffect(() => {
    if (typed.length < 3) return;
    const later = setTimeout(async () => {
      const answer = await ask('name.free', { name: typed });
      if (answer.ok) setNow({ name: typed, free: answer.free, near: answer.others.slice(0, 3) });
    }, 250);
    return () => clearTimeout(later);
  }, [typed]);
  return now && now.name === name ? now : { free: null, near: [] };
}
