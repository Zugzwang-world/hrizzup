'use client';

import { type ReactNode, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button.tsx';
import { Icon } from '@/components/ui/icons.tsx';
import { ai as says } from '@/content/words/studio-ai.ts';
import { copyText } from '../send.ts';
import styles from './ai.module.css';
import { copies, type GuideStep, type GuideWay, places } from './guide.ts';

/** The button to press over there, drawn small: its words are what somebody looks for, so they stand in it. */
export function Press({ says: words }: { says: string }) {
  return (
    <span className={styles.press} aria-hidden="true">
      <i />
      <i />
      <b>{words}</b>
    </span>
  );
}

export function Different({ lines, title }: { lines: readonly string[]; title?: string }) {
  return (
    <details className={styles.different}>
      <summary>{title ?? says.different}</summary>
      <ul>
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </details>
  );
}

/** Something to copy, shown as it is. */
export function ToCopy({ text, label }: { text: string; label: string }) {
  return (
    <div className={styles.toCopy}>
      <code>{text}</code>
      <Button
        icon={<Icon name="copy" />}
        aria-label={`${says.copy}: ${label}`}
        onClick={() => void copyText(text)}
      >
        {says.copy}
      </Button>
    </div>
  );
}

/** Where this site stands: known in the browser only. */
export function useOrigin(): string {
  const [origin, setOrigin] = useState('');
  useEffect(() => setOrigin(window.location.origin), []);
  return origin;
}

/** Our address, ready to be copied. */
export function Address() {
  const origin = useOrigin();
  return <ToCopy text={origin ? copies.address(origin) : ''} label={says.connect.address} />;
}

/** What belongs to one step: the picture, the way there, what to copy. */
export function StepParts({ step }: { step: GuideStep }) {
  const origin = useOrigin();
  return (
    <>
      {step.open && (
        <Button href={places[step.open](origin)} target="_blank" rel="noopener">
          {says.open(step.open === 'claude-form' ? 'Claude' : 'ChatGPT')}
        </Button>
      )}
      {step.copy && (
        <ToCopy text={origin ? copies[step.copy](origin) : ''} label={says.connect.address} />
      )}
      {step.press && <Press says={step.press} />}
    </>
  );
}

/** One step at a time. */
export function OneByOne({ way, done, last }: { way: GuideWay; done: () => void; last: string }) {
  const [at, setAt] = useState(0);
  const step = way.steps[at];
  if (!step) return null;
  const end = at === way.steps.length - 1;
  return (
    <div className={styles.part}>
      <p className={styles.count}>{says.step(at + 1, way.steps.length)}</p>
      <div className={styles.step} aria-live="polite">
        <p>{step.do}</p>
        <StepParts step={step} />
        {step.sees && <p className={styles.quiet}>{step.sees}</p>}
      </div>
      <div className={styles.acts}>
        <Button kind="main" onClick={end ? done : () => setAt(at + 1)}>
          {end ? last : says.next}
        </Button>
        {at > 0 && (
          <Button kind="quiet" onClick={() => setAt(at - 1)}>
            {says.before}
          </Button>
        )}
      </div>
      {way.different && <Different lines={way.different} />}
    </div>
  );
}

export const Quiet = ({ children }: { children: ReactNode }) => (
  <p className={styles.quiet}>{children}</p>
);
