'use client';

import type { Page } from '@hrizzup/page';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button.tsx';
import { toast } from '@/components/ui/toast.ts';
import { people } from '@/content/words/people.ts';
import { says } from '@/content/words/studio.ts';
import { ask, type Meeting } from '../calls.ts';
import { dayOf } from '../days.ts';
import styles from './people.module.css';

const words = people.met;

/** Who left a line after meeting: nothing stands on the page before its owner's tap, and it can be taken off at any time. */
export function Met({
  meetings,
  kind,
  change,
  again,
  stands,
}: {
  meetings: readonly Meeting[];
  kind: Page['kind'];
  change: (to: readonly Meeting[]) => void;
  again: () => Promise<void>;
  /** Makes room on the page for whoever got a yes. */
  stands: () => void;
}) {
  const router = useRouter();
  const [all, setAll] = useState(false);
  const waits = meetings.filter((one) => one.state === 'waits');
  const rest = meetings.filter((one) => one.state !== 'waits');

  const set = async (one: Meeting, to: 'shown' | 'kept' | 'away') => {
    const before = meetings;
    change(
      to === 'away'
        ? meetings.filter((it) => it.id !== one.id)
        : meetings.map((it) => (it.id === one.id ? { ...it, state: to } : it)),
    );
    const answer = await ask('meet.set', { id: one.id, to });
    if (!answer.ok) {
      change(before);
      return toast({ says: answer.says || says.lost, kind: 'wrong' });
    }
    if (to === 'shown') stands();
    toast(
      to === 'shown'
        ? { says: words.shown, act: { says: words.see, do: () => router.push('/studio') } }
        : { says: to === 'kept' ? words.kept : words.thrown },
    );
    // The other side is offered the same now, and theirs may be waiting here.
    if (to === 'shown') await again();
  };

  return (
    <section className={styles.met} aria-label={kind === 'person' ? words.title : words.business}>
      {waits.map((one) => (
        <article key={one.id} className={styles.card} data-fresh="">
          <header>
            <h2 dir="auto">{one.back ? words.back(one.name) : words.wants(one.name)}</h2>
            <small>{dayOf(one.day)}</small>
          </header>
          <Line one={one} />
          <div className={styles.acts}>
            <Button kind="main" onClick={() => void set(one, 'shown')}>
              {one.back ? words.backYes : words.yes}
            </Button>
            {!one.back && <Button onClick={() => void set(one, 'kept')}>{words.keep}</Button>}
            <Button kind="quiet" onClick={() => void set(one, 'away')}>
              {one.back ? words.backNo : words.throw}
            </Button>
          </div>
        </article>
      ))}
      {rest.length > 0 && (
        <details open={all} onToggle={(event) => setAll(event.currentTarget.open)}>
          <summary>{kind === 'person' ? words.list : words.business}</summary>
          <ul>
            {(all ? rest : []).map((one) => (
              <li key={one.id}>
                <b dir="auto">{one.name}</b>
                <Line one={one} />
                <small>{dayOf(one.day)}</small>
                <div className={styles.acts}>
                  <Button onClick={() => void set(one, one.state === 'shown' ? 'kept' : 'shown')}>
                    {one.state === 'shown' ? words.off : words.putOn}
                  </Button>
                  <Button kind="quiet" onClick={() => void set(one, 'away')}>
                    {words.throw}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}

function Line({ one }: { one: Meeting }) {
  return (
    <>
      <p dir="auto">{one.line}</p>
      {(one.place || one.page || one.reach) && (
        <p className={styles.ways}>
          {one.place && <span dir="auto">{one.place}</span>}
          {one.page && (
            <a href={one.page} target="_blank" rel="noopener">
              {people.pile.page}
            </a>
          )}
          {one.reach && <span dir="auto">{one.reach}</span>}
        </p>
      )}
    </>
  );
}
