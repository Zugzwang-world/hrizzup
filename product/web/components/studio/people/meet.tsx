'use client';

import type { FileFacts, Page } from '@hrizzup/page';
import { type FormEvent, useState } from 'react';
import { useCheck } from '@/components/sheet/use-check.ts';
import { Button } from '@/components/ui/button.tsx';
import { Field } from '@/components/ui/field.tsx';
import { Failed } from '@/components/ui/states.tsx';
import { TextArea } from '@/components/ui/text-area.tsx';
import { people } from '@/content/words/people.ts';
import { says } from '@/content/words/studio.ts';
import { ask } from '../calls.ts';
import { today } from '../days.ts';
import { FirstLook } from '../links/small-page.tsx';
import styles from './people.module.css';

const words = people.met;

export type MeetProps = {
  code: string;
  /** Whose code it is: their page as everybody sees it. */
  page: Page;
  files: Readonly<Record<string, FileFacts>>;
  address: string;
  /** Whoever scans it, when they are signed in and have a page. */
  me: { name: string; page: string } | null;
  siteKey: string | undefined;
};

/** After scanning somebody's code: whose it is, one line, the day, and the two of them have met here as well. */
export function Meet({ code, page, files, address, me, siteKey }: MeetProps) {
  const [line, setLine] = useState('');
  const [state, setState] = useState<'still' | 'sending' | 'left'>('still');
  const [wrong, setWrong] = useState('');
  const check = useCheck(siteKey, 'meet');

  const leave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (state === 'sending') return;
    const fields = new FormData(event.currentTarget);
    const said = (key: string) => String(fields.get(key) ?? '').trim();
    setState('sending');
    setWrong('');
    let proof: string | undefined;
    if (!me) {
      try {
        proof = await check.answer();
      } catch {
        check.spent();
        setState('still');
        return setWrong(people.write.faults['bot-check'] ?? '');
      }
    }
    const [name, reach, place] = [said('name'), said('reach'), said('place')];
    const answer = await ask('meet.leave', {
      code,
      line: line.trim(),
      day: said('day') || today(),
      ...(place ? { place } : {}),
      ...(me ? {} : { name, reach }),
      ...(proof ? { check: proof } : {}),
    });
    check.spent();
    if (!answer.ok) {
      setState('still');
      return setWrong(answer.why === 'slow-down' ? words.once : answer.says || says.lost);
    }
    try {
      if (!me) sessionStorage.setItem('hz-first', JSON.stringify({ name, met: code }));
    } catch {
      // The meeting still waits on the server, under this browser's cookie.
    }
    setState('left');
    window.scrollTo(0, 0);
  };

  return (
    <main className={styles.meet}>
      <a className={styles.whose} href={address}>
        <span aria-hidden="true">
          <FirstLook page={page} files={files} />
        </span>
        <span>
          <strong dir="auto">{page.name}</strong>
          {page.line && <small dir="auto">{page.line}</small>}
        </span>
      </a>
      {state === 'left' ? (
        <div role="status" className={styles.left}>
          <h1>{words.left(page.name)}</h1>
          <p>{words.leftSays(page.name)}</p>
          {!me && (
            <>
              <p>{words.makeSays}</p>
              <Button kind="main" href="/start">
                {words.make}
              </Button>
            </>
          )}
        </div>
      ) : (
        <form onSubmit={leave} onFocus={me ? undefined : check.begin}>
          <h1 dir="auto">{words.who(page.name)}</h1>
          <TextArea
            label={page.kind === 'person' ? words.line : words.lineBusiness}
            most={280}
            rows={3}
            required
            value={line}
            onChange={(event) => setLine(event.target.value)}
          />
          {me ? (
            <p className={styles.quiet}>{words.with(me.name)}</p>
          ) : (
            <>
              <Field label={words.name} name="name" autoComplete="name" maxLength={60} required />
              <Field
                label={words.reach}
                help={words.reachHelp}
                name="reach"
                autoComplete="email"
                maxLength={120}
              />
            </>
          )}
          <div className={styles.two}>
            <Field label={words.day} type="date" name="day" defaultValue={today()} max={today()} />
            <Field label={words.place} name="place" maxLength={80} autoComplete="off" />
          </div>
          <div ref={check.box} />
          {wrong && <Failed happened={wrong} />}
          <Button kind="main" type="submit" full wait={state === 'sending'} disabled={!line.trim()}>
            {words.leave}
          </Button>
        </form>
      )}
    </main>
  );
}

/** A code that was changed, or never was one: the same answer for both. */
export function GoneCode({ title, line }: { title: string; line: string }) {
  return (
    <main className={styles.meet}>
      <div className={styles.left}>
        <h1>{title}</h1>
        <p>{line}</p>
        <Button href="/">{says.back}</Button>
      </div>
    </main>
  );
}
