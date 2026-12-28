'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button.tsx';
import { Failed } from '@/components/ui/states.tsx';
import { says as studio } from '@/content/words/studio.ts';
import { ai as says } from '@/content/words/studio-ai.ts';
import { useDesk } from '../desk.ts';
import styles from './ai.module.css';
import { door, places } from './guide.ts';
import { useInvite } from './invite.ts';
import { useKept } from './kept.ts';
import { Different, Press, Quiet, ToCopy, useOrigin } from './steps.tsx';
import { useGuest } from './use-guest.ts';
import { Wishes } from './wishes.tsx';

const words = says.claude;

/** Once: Hrizzup goes into Claude. Every time after: a wish, and Claude opens with it written already. */
export function Claude() {
  const [added, setAdded] = useKept('hz-claude');
  return added ? (
    <Talk notAdded={() => setAdded(null)} />
  ) : (
    <AddToClaude done={() => setAdded('yes')} />
  );
}

function AddToClaude({ done }: { done: () => void }) {
  const origin = useOrigin();
  const [opened, setOpened] = useState(false);
  return (
    <div className={styles.part}>
      <h3>{words.add}</h3>
      <ol className={styles.short}>
        {words.addSteps.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ol>
      <Press says="Add" />
      <div className={styles.acts}>
        <Button
          kind={opened ? 'plain' : 'main'}
          href={places['claude-form'](origin)}
          target="_blank"
          rel="noopener"
          onClick={() => setOpened(true)}
        >
          {words.addOpen}
        </Button>
        <Button kind={opened ? 'main' : 'quiet'} onClick={done}>
          {opened ? words.added : words.already}
        </Button>
      </div>
      <Quiet>{words.once}</Quiet>
      <Different lines={[...words.differentAdd, words.free, words.work]} />
      {opened && origin && <ToCopy text={door(origin)} label={says.connect.address} />}
    </div>
  );
}

function Talk({ notAdded }: { notAdded: () => void }) {
  const { draft } = useDesk();
  const { code, lost, again } = useInvite(draft.id, draft);
  const guest = useGuest(draft);
  const [sent, setSent] = useState(false);
  if (lost) return <Failed happened={studio.lost} act={{ says: says.again, do: again }} />;
  // It is here already: another wish goes on in the chat over there.
  const waits = sent && !guest;
  return (
    <div className={styles.part}>
      <h3>{words.talk}</h3>
      {waits ? (
        <>
          <p>{words.sent}:</p>
          <ol className={styles.short}>
            {words.sentSteps.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ol>
          <Press says="Always allow" />
          <p className={styles.waits} role="status">
            {words.waiting}
          </p>
          <Different title={words.nothing} lines={words.nothingSteps} />
          <Button kind="quiet" onClick={() => setSent(false)}>
            {says.before}
          </Button>
        </>
      ) : (
        <>
          <p>{words.talkSays}</p>
          <Wishes
            act={words.send}
            to={(wish) =>
              code
                ? `https://claude.ai/new?q=${encodeURIComponent(`${words.line(code)} ${wish}`)}`
                : undefined
            }
            onWish={() => setSent(true)}
          />
        </>
      )}
      <Button kind="quiet" onClick={notAdded}>
        {words.notAdded}
      </Button>
    </div>
  );
}
