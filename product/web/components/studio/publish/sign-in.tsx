'use client';

import { type FormEvent, useState } from 'react';
import { useCheck } from '@/components/sheet/use-check.ts';
import { Button } from '@/components/ui/button.tsx';
import { Field } from '@/components/ui/field.tsx';
import { says } from '@/content/words/studio.ts';
import { goingWords } from '@/content/words/studio-going.ts';
import { EMAIL_CODE_ACTION } from '@/lib/turnstile.ts';
import styles from './publish.module.css';

const words = goingWords.signIn;

/**
 * Signing in where one stands: with Google, or with a code by mail. The mail's two steps happen here without leaving the page, so
 * whatever somebody was doing is still there afterwards. The routes behind it are the site's own (app/auth).
 */
export function SignIn({
  siteKey,
  next,
  done,
  why,
}: {
  siteKey: string | undefined;
  /** Where Google brings them back to. */
  next: string;
  done: () => void;
  why: string;
}) {
  const [step, setStep] = useState<'mail' | 'code'>('mail');
  const [mail, setMail] = useState('');
  const [wait, setWait] = useState(false);
  const [wrong, setWrong] = useState('');
  const check = useCheck(siteKey, EMAIL_CODE_ACTION);

  const send = async (to: string, fields: Record<string, string>) => {
    const body = new FormData();
    for (const [key, value] of Object.entries(fields)) body.set(key, value);
    const answer = await fetch(to, { method: 'POST', body });
    // These routes answer with where to go next; what went wrong stands in that address.
    return new URL(answer.url).searchParams.get('error');
  };

  const ask = async (event: FormEvent) => {
    event.preventDefault();
    if (wait) return;
    setWait(true);
    setWrong('');
    try {
      const answer = await check.answer();
      const failed = await send('/auth/email/code', {
        email: mail,
        next,
        'cf-turnstile-response': answer,
      });
      check.spent();
      if (failed) setWrong(words.wrong[failed] ?? words.wrong.send ?? '');
      else setStep('code');
    } catch {
      check.spent();
      setWrong(words.wrong['bot-check'] ?? '');
    }
    setWait(false);
  };

  const enter = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const code = String(new FormData(event.currentTarget).get('code') ?? '');
    setWait(true);
    setWrong('');
    try {
      const failed = await send('/auth/code/verify', { code });
      if (failed) setWrong(words.wrong[failed] ?? words.wrong['verify-failed'] ?? '');
      else done();
    } catch {
      setWrong(says.lost);
    }
    setWait(false);
  };

  return (
    <section className={styles.signIn}>
      <h2>{words.title}</h2>
      <p>{why}</p>
      <form action="/auth/google" method="post">
        <input type="hidden" name="next" value={next} />
        <Button type="submit" full>
          {words.google}
        </Button>
      </form>
      {step === 'mail' ? (
        <form onSubmit={ask} onFocus={check.begin}>
          <Field
            label={words.mail}
            type="email"
            name="email"
            autoComplete="email"
            inputMode="email"
            required
            maxLength={254}
            value={mail}
            wrong={wrong || undefined}
            onChange={(event) => setMail(event.target.value)}
          />
          <div ref={check.box} />
          <Button type="submit" full wait={wait} disabled={!siteKey}>
            {words.send}
          </Button>
        </form>
      ) : (
        <form onSubmit={enter}>
          <Field
            label={words.code}
            help={words.sent(mail)}
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            required
            data-first=""
            wrong={wrong || undefined}
          />
          <Button kind="main" type="submit" full wait={wait}>
            {words.enter}
          </Button>
          <Button
            kind="quiet"
            onClick={() => {
              setStep('mail');
              setWrong('');
            }}
          >
            {words.again}
          </Button>
        </form>
      )}
    </section>
  );
}
