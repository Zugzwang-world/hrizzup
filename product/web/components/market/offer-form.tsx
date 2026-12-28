'use client';

import type { Page } from '@hrizzup/page';
import { type FormEvent, type ReactNode, useMemo, useRef, useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Button } from '@/components/ui/button.tsx';
import { Field } from '@/components/ui/field.tsx';
import { TextArea } from '@/components/ui/text-area.tsx';
import { market } from '@/content/words/market.ts';
import { offer } from '@/content/words/offer.ts';
import { type Caller, call as realCall } from '@/lib/studio/call.ts';
import styles from './offer.module.css';
import { onNobody } from './offer.ts';

/** What was sent is gone from the screen, so whoever can't see it is taken to what stands there now. */
const hear = (heading: HTMLElement | null) => heading?.focus();

const NAME = 80;
const SAYS = 300;

/**
 * "Let others use this": how a page looks, given to everybody. It shows what goes along and what stays before it asks for anything,
 * and what is sent waits until somebody at Hrizzup has looked at it.
 */
export function OfferForm({
  id,
  page,
  signIn,
  call = realCall,
  after,
}: {
  id: string;
  page: Page;
  /** Asks who they are, where they stand; without it the line says that they have to be signed in. */
  signIn?: (why: string, done: () => void) => ReactNode;
  call?: Caller;
  /** Where to go from the thank-you: one or two buttons. */
  after?: ReactNode;
}) {
  const [name, setName] = useState('');
  const [says, setSays] = useState('');
  const [busy, setBusy] = useState(false);
  const [wrong, setWrong] = useState<{ why: string; says: string }>();
  const [done, setDone] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const nobody = useMemo(() => onNobody(page), [page]);

  const send = async () => {
    if (busy) return;
    setBusy(true);
    setWrong(undefined);
    const answer = await call('market.offer', {
      id,
      sort: 'look',
      name: name.trim(),
      says: says.trim(),
    });
    setBusy(false);
    if (answer.ok) return setDone(true);
    setWrong({
      why: answer.why,
      says: answer.why === 'offline' ? offer.offline : answer.says,
    });
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (name.trim()) return void send();
    setWrong({ why: 'name', says: offer.nameWrong });
    field.current?.focus();
  };

  if (done) {
    return (
      <div className={styles.done}>
        <h2 ref={hear} tabIndex={-1}>
          {offer.done}
        </h2>
        <p>{offer.doneSays(name.trim())}</p>
        {after && <p className={styles.acts}>{after}</p>}
      </div>
    );
  }
  return (
    <div className={styles.offer}>
      <figure>
        <figcaption>{offer.shown}</figcaption>
        <div className={styles.given} inert aria-hidden="true">
          <Sheet page={nobody} files={{}} mode="still" awake={false} />
        </div>
      </figure>
      <div>
        <dl>
          <dt>{offer.goes}</dt>
          <dd>{page.look.ground.file ? offer.goesWithout : offer.goesWith}</dd>
          <dt>{offer.stays}</dt>
          <dd>
            {offer.staysWith} {page.look.ground.file && offer.photo}
          </dd>
        </dl>
        <form onSubmit={submit} noValidate>
          <Field
            ref={field}
            label={offer.name}
            help={offer.nameHelp}
            wrong={wrong?.why === 'name' && wrong.says}
            maxLength={NAME}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              if (wrong?.why === 'name') setWrong(undefined);
            }}
          />
          <TextArea
            label={offer.says}
            help={offer.saysHelp}
            most={SAYS}
            rows={2}
            value={says}
            onChange={(event) => setSays(event.target.value)}
          />
          <p className={styles.by}>
            {page.name === market.newPage ? offer.byNobody : offer.by(page.name)}
          </p>
          {wrong && wrong.why !== 'name' && !(wrong.why === 'sign-in' && signIn) && (
            <p role="alert">{wrong.says}</p>
          )}
          <Button type="submit" kind="main" wait={busy}>
            {offer.send}
          </Button>
        </form>
        {wrong?.why === 'sign-in' && signIn?.(wrong.says, send)}
      </div>
    </div>
  );
}
