'use client';

import type { Page } from '@hrizzup/page';
import { useState } from 'react';
import { Button } from '@/components/ui/button.tsx';
import { Field } from '@/components/ui/field.tsx';
import { Pick } from '@/components/ui/pick.tsx';
import { linkWords } from '@/content/words/studio-links.ts';
import type { Link } from '../calls.ts';
import styles from './links.module.css';
import { startWith } from './shows.ts';
import { linksOf } from './store.ts';

/** A new link: whom it is for, and whether it begins with everything or with nothing. */
export function Make({ id, page, done }: { id: string; page: Page; done: (link: Link) => void }) {
  const [name, setName] = useState('');
  const [first, setFirst] = useState<'everything' | 'nothing'>('everything');
  const [wait, setWait] = useState(false);
  const [wrong, setWrong] = useState('');
  return (
    <form
      className={styles.form}
      onSubmit={async (event) => {
        event.preventDefault();
        if (!name.trim() || wait) return;
        setWait(true);
        const start = startWith(page, { show: [], hide: [], news: 'hide' }, first);
        const answer = await linksOf(id).make({ name: name.trim(), ...start });
        setWait(false);
        if (answer.ok) done(answer.link);
        else setWrong(answer.says || linkWords.state.waits);
      }}
    >
      <Field
        label={linkWords.who}
        help={linkWords.whoHelp}
        wrong={wrong || undefined}
        value={name}
        maxLength={60}
        data-first=""
        autoComplete="off"
        onChange={(event) => setName(event.target.value)}
      />
      <div className={styles.quick}>
        {linkWords.whoFor.map((one) => (
          <button key={one} type="button" onClick={() => setName(one)}>
            {one}
          </button>
        ))}
      </div>
      <Pick
        label={linkWords.start}
        name="link-start"
        value={[first]}
        items={(['everything', 'nothing'] as const).map((one) => ({
          id: one,
          says: linkWords.starts[one],
          note: linkWords.startsNote[one],
        }))}
        onChange={([to]) => setFirst(to as typeof first)}
      />
      <Button kind="main" type="submit" full disabled={!name.trim()} wait={wait}>
        {linkWords.makeIt}
      </Button>
    </form>
  );
}
