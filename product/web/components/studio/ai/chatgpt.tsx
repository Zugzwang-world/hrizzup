'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button.tsx';
import { Failed, Wait } from '@/components/ui/states.tsx';
import { TextArea } from '@/components/ui/text-area.tsx';
import { guide } from '@/content/words/connect-guide.ts';
import { says as studio } from '@/content/words/studio.ts';
import { ai as says } from '@/content/words/studio-ai.ts';
import { ask } from '../calls.ts';
import { useDesk } from '../desk.ts';
import { copyText } from '../send.ts';
import styles from './ai.module.css';
import { bringBack } from './answers.ts';
import { useInvite } from './invite.ts';
import { useKept } from './kept.ts';
import { OneByOne, Quiet, ToCopy } from './steps.tsx';
import { Wishes } from './wishes.tsx';

const words = says.chatgpt;
const PLANS = ['any', 'work'] as const;
/** Longer than this doesn't fit into an address: it goes by the clipboard. */
const IN_ADDRESS = 1900;
/** What ChatGPT reads in one go without trouble. */
const MOST = 12_000;

const chat = (text: string) => `https://chatgpt.com/?q=${encodeURIComponent(text)}`;

/** Two ways in, by the plan somebody has: copying over and back works for everybody, coming in by itself for a few. */
export function ChatGPT() {
  const [plan, setPlan] = useKept('hz-chatgpt');
  if (plan !== 'any' && plan !== 'work')
    return (
      <div className={styles.choose}>
        <h3 id="hz-which-plan">{words.plan}</h3>
        <ul aria-labelledby="hz-which-plan">
          {PLANS.map((one) => (
            <li key={one}>
              <button type="button" onClick={() => setPlan(one)}>
                <b>{words.plans[one].says}</b>
                <small>{words.plans[one].note}</small>
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  return (
    <>
      {plan === 'work' ? <ComesIn /> : <OverAndBack />}
      <div className={styles.part}>
        <Button kind="quiet" onClick={() => setPlan(null)}>
          {words.planOther}
        </Button>
        {plan === 'any' && (
          <details className={styles.different}>
            <summary>{words.tryIt}</summary>
            <Button onClick={() => setPlan('work')}>{words.tryAct}</Button>
          </details>
        )}
      </div>
    </>
  );
}

function ComesIn() {
  const { draft } = useDesk();
  const [added, setAdded] = useKept('hz-chatgpt-in');
  const { code, lost, again } = useInvite(draft.id, draft);
  const [wish, setWish] = useState<string | null>(null);
  const whole = guide.find((one) => one.id === 'chatgpt')?.ways[1];
  // Only how it gets into ChatGPT. The line to say there, and letting it in, come here by themselves.
  const way = whole && { ...whole, steps: whole.steps.filter((one) => !one.after) };
  if (!added && way) return <OneByOne way={way} done={() => setAdded('yes')} last={words.withIt} />;
  if (lost) return <Failed happened={studio.lost} act={{ says: says.again, do: again }} />;
  return (
    <div className={styles.part}>
      <h3>{words.withIt}</h3>
      {wish !== null && code ? (
        <>
          <p>{words.withItSays}</p>
          <ToCopy text={`${says.claude.line(code)} ${wish}`} label={words.withIt} />
          <div className={styles.acts}>
            <Button kind="main" href="https://chatgpt.com/" target="_blank" rel="noopener">
              {says.open(says.names.chatgpt)}
            </Button>
            <Button kind="quiet" onClick={() => setWish(null)}>
              {says.before}
            </Button>
          </div>
        </>
      ) : (
        <Wishes act={says.next} onWish={setWish} />
      )}
      <Button kind="quiet" onClick={() => setAdded(null)}>
        {words.tryAct}
      </Button>
    </div>
  );
}

/** The page goes over as text, the answer comes back as text. Three small screens, one after the other. */
function OverAndBack() {
  const { draft } = useDesk();
  const [text, setText] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
  const [lost, setLost] = useState(false);
  const [gone, setGone] = useState(false);

  const write = async (wish: string) => {
    setAsking(true);
    setLost(false);
    const answer = await ask('ai.text', { id: draft.id, wish, for: 'paste', most: MOST });
    setAsking(false);
    if (answer.ok) setText(answer.text);
    else setLost(true);
  };
  const again = () => {
    setText(null);
    setGone(false);
  };

  if (asking) return <Wait says={studio.wait} />;
  if (text === null)
    return (
      <div className={styles.part}>
        <h3>{words.want}</h3>
        {lost && <Failed happened={studio.lost} />}
        <Wishes act={says.next} onWish={(wish) => void write(wish)} />
      </div>
    );
  const typed = text.length <= IN_ADDRESS;
  return (
    <div className={styles.part}>
      {gone ? <Bring /> : <p>{typed ? words.takeTyped : words.takeSays}</p>}
      <Button
        kind={gone ? 'plain' : 'main'}
        href={chat(typed ? text : words.typed)}
        target="_blank"
        rel="noopener"
        onClick={() => {
          if (!typed) void copyText(text);
          setGone(true);
        }}
      >
        {gone ? words.takeAgain : typed ? says.open(says.names.chatgpt) : words.take}
      </Button>
      <Button kind="quiet" onClick={again}>
        {words.otherWish}
      </Button>
      {!gone && <Quiet>{says.safe}</Quiet>}
    </div>
  );
}

function Bring() {
  const { draft, setOpen } = useDesk();
  const [value, setValue] = useState('');
  const [state, setState] = useState<'still' | 'reads' | 'none' | 'clip' | 'lost'>('still');

  const use = async (text: string) => {
    if (!text.trim()) return;
    setState('reads');
    const back = await bringBack(draft, text, says.names.chatgpt);
    if (!back.ok) return setState('lost');
    if (back.steps.length === 0) return setState('none');
    // The page itself shows what came of it, with "Keep" and "Take all back".
    setOpen(null);
  };
  const paste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setValue(text);
      await use(text);
    } catch {
      setState('clip');
    }
  };
  return (
    <>
      <h3>{words.bring}</h3>
      <p>{words.bringSays}</p>
      {state === 'reads' ? (
        <Wait says={words.reading} />
      ) : (
        <>
          <TextArea
            label={words.field}
            rows={4}
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              setState('still');
            }}
            onPaste={(event) => {
              const text = event.clipboardData.getData('text/plain');
              if (!text.trim() || value) return;
              event.preventDefault();
              setValue(text);
              void use(text);
            }}
            {...(state === 'clip' ? { help: words.clip } : {})}
          />
          {state === 'none' && <Failed happened={words.none} safe={words.noneSays} />}
          {state === 'lost' && <Failed happened={studio.lost} />}
          <Button kind="main" onClick={() => void (value.trim() ? use(value) : paste())}>
            {value.trim() ? words.use : words.paste}
          </Button>
        </>
      )}
    </>
  );
}
