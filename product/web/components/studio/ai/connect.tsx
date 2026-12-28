import { guide } from '@/content/words/connect-guide.ts';
import { ai as says } from '@/content/words/studio-ai.ts';
import { dayOf } from '../days.ts';
import styles from './connect.module.css';
import type { GuidePart } from './guide.ts';
import { Address, Different, StepParts } from './steps.tsx';
import { TestIt } from './test-it.tsx';

const words = says.connect;

/** `/connect`: one part for each AI, a few steps each, our address to copy, and a way to see whether it works. */
export function Guide() {
  return (
    <main className={styles.guide}>
      <header>
        <h1>{words.title}</h1>
        <p>{words.says}</p>
      </header>
      <nav aria-label={says.which}>
        <ul>
          {guide.map((part) => (
            <li key={part.id}>
              <a href={`#${part.id}`}>{part.name}</a>
            </li>
          ))}
        </ul>
      </nav>
      {guide.map((part) => (
        <Part key={part.id} part={part} />
      ))}
      <section id="address" aria-labelledby="address-title">
        <h2 id="address-title">{words.address}</h2>
        <p>{words.addressSays}</p>
        <Address />
      </section>
      <section id="test" aria-labelledby="test-title">
        <h2 id="test-title">{words.test}</h2>
        <TestIt />
      </section>
      <section id="can" aria-labelledby="can-title">
        <h2 id="can-title">{words.can}</h2>
        <ul className={styles.can}>
          {words.cans.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>
    </main>
  );
}

function Part({ part }: { part: GuidePart }) {
  return (
    <section id={part.id} aria-labelledby={`${part.id}-title`}>
      <h2 id={`${part.id}-title`}>{part.name}</h2>
      <p>{part.says}</p>
      {part.ways.map((way) => (
        <div key={way.title ?? part.id} className={styles.way}>
          {way.title && <h3>{way.title}</h3>}
          <ol>
            {way.steps.map((step) => (
              <li key={step.do}>
                <div>
                  <p>{step.do}</p>
                  <StepParts step={step} />
                  {step.sees && <p className={styles.sees}>{step.sees}</p>}
                </div>
              </li>
            ))}
          </ol>
          {way.different && <Different lines={way.different} />}
        </div>
      ))}
      <p className={styles.checked}>
        {words.checked(dayOf(part.checked))}{' '}
        <a href={part.from} rel="noopener nofollow" target="_blank">
          {words.source(part.id === 'own' ? 'Open WebUI' : part.name)}
        </a>
      </p>
    </section>
  );
}
