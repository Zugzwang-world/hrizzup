'use client';

import { Button } from '@/components/ui/button.tsx';
import { ai as says } from '@/content/words/studio-ai.ts';
import styles from './ai.module.css';
import { ChatGPT } from './chatgpt.tsx';
import { Claude } from './claude.tsx';
import { useKept } from './kept.ts';
import { OpenRouter } from './talk.tsx';

const WHICH = ['claude', 'chatgpt', 'openrouter', 'other'] as const;
type Which = (typeof WHICH)[number];
const known = (kept: string | null): Which | null => WHICH.find((one) => one === kept) ?? null;

/** Which AI somebody uses is asked once; from then on it opens there, and shows only that one's steps. */
export function YourAi({ half }: { half: (on: boolean) => void }) {
  const [kept, keep] = useKept('hz-ai');
  const which = known(kept);
  if (!which)
    return (
      <div className={styles.choose}>
        <h3 id="hz-which-ai">{says.which}</h3>
        <ul aria-labelledby="hz-which-ai">
          {WHICH.map((one) => (
            <li key={one}>
              <button type="button" onClick={() => keep(one)}>
                <b>{says.names[one]}</b>
                <small>{says.notes[one]}</small>
              </button>
            </li>
          ))}
        </ul>
        <p className={styles.quiet}>{says.safe}</p>
      </div>
    );
  return (
    <div className={styles.one}>
      {which === 'claude' && <Claude />}
      {which === 'chatgpt' && <ChatGPT />}
      {which === 'openrouter' && <OpenRouter half={half} />}
      {which === 'other' && <Other toFree={() => keep('openrouter')} />}
      <p className={styles.last}>
        <Button kind="quiet" onClick={() => keep(null)}>
          {says.another}
        </Button>
      </p>
    </div>
  );
}

function Other({ toFree }: { toFree: () => void }) {
  return (
    <div className={styles.part}>
      <p>{says.other.says}</p>
      <Button kind="main" href="/connect">
        {says.other.guide}
      </Button>
      <p className={styles.quiet}>{says.other.easy}</p>
      <Button onClick={toFree}>{says.open(says.names.openrouter)}</Button>
    </div>
  );
}
