'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Button } from '@/components/ui/button.tsx';
import { Field } from '@/components/ui/field.tsx';
import { Failed, Wait } from '@/components/ui/states.tsx';
import { ai as says } from '@/content/words/studio-ai.ts';
import { useDesk } from '../desk.ts';
import styles from './ai.module.css';
import { type Conversation, conversationOf, type Entry } from './conversation.ts';
import {
  choose,
  comeBack,
  FREE,
  forget,
  type Model,
  modelName,
  models,
  signedIn,
  wayIn,
  wentFrom,
} from './openrouter.ts';
import { Quiet } from './steps.tsx';
import { WISH } from './wishes.tsx';

const words = says.openrouter;
const aiOf = (page: string) => `/studio/ai?page=${encodeURIComponent(page)}`;

/** An AI for somebody without any: signing in is one tap, and what is said here changes the page beside it. */
export function OpenRouter({ half }: { half: (on: boolean) => void }) {
  const { draft } = useDesk();
  const [state, setState] = useState<'out' | 'coming' | 'failed' | 'in'>(() =>
    signedIn() ? 'in' : 'out',
  );
  // Back from signing in: the code stands in the address for a moment only.
  const asked = useRef(false);
  useEffect(() => {
    const here = new URL(window.location.href);
    const code = here.searchParams.get('code');
    if (!code || asked.current) return;
    asked.current = true;
    const proof = here.searchParams.get('state');
    for (const name of ['code', 'state']) here.searchParams.delete(name);
    window.history.replaceState(window.history.state, '', here);
    setState('coming');
    const from = wentFrom();
    void comeBack(code, proof).then((ok) => {
      if (ok && from && from !== draft.id) window.location.replace(aiOf(from));
      else setState(ok ? 'in' : 'failed');
    });
  }, [draft]);

  // While somebody talks, a phone shows half of the drawer and the page above it.
  useEffect(() => {
    half(state === 'in');
    return () => half(false);
  }, [state, half]);

  if (state === 'coming') return <Wait says={words.coming} />;
  if (state === 'in') return <TalkHere out={() => setState('out')} />;
  return (
    <div className={styles.part}>
      {state === 'failed' && <Failed happened={words.failed} safe={words.failedSays} />}
      <p>{words.says}</p>
      <Button
        kind="main"
        onClick={() =>
          void wayIn(`${window.location.origin}/studio/ai`, draft.id).then((to) =>
            window.location.assign(to),
          )
        }
      >
        {words.signIn}
      </Button>
      <Quiet>{words.signInSays}</Quiet>
      <Quiet>{words.learns}</Quiet>
    </div>
  );
}

function TalkHere({ out }: { out: () => void }) {
  const { draft } = useDesk();
  const talk = conversationOf(draft);
  const { entries, busy, left } = useSyncExternalStore(talk.listen, talk.now, talk.now);
  const [wish, setWish] = useState('');
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => void talk.count(), [talk]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: every new line comes into sight
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' });
  }, [entries.length, busy]);

  const send = (text: string) => {
    if (!text.trim() || busy) return;
    setWish('');
    void talk.send(text.trim());
  };
  return (
    <div className={styles.talk}>
      {entries.length === 0 ? (
        <>
          <p>{words.empty}</p>
          <ul className={styles.wishes}>
            {says.wishes.slice(1).map((one) => (
              <li key={one.id}>
                <button type="button" onClick={() => send(one.says)}>
                  {one.says}
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <ol className={styles.said} aria-live="polite">
          {entries.map((entry) => (
            <li key={entry.id} data-who={entry.who}>
              <Said entry={entry} talk={talk} out={out} />
            </li>
          ))}
        </ol>
      )}
      {busy && (
        <p className={styles.waits} role="status">
          {busy === 'thinking' ? words.thinking : words.working}
          <Button kind="quiet" onClick={talk.stop}>
            {words.stop}
          </Button>
        </p>
      )}
      <div ref={end} className={styles.end} />
      <form
        className={styles.write}
        onSubmit={(event) => {
          event.preventDefault();
          send(wish);
        }}
      >
        <textarea
          aria-label={words.field}
          placeholder={words.field}
          rows={1}
          maxLength={WISH}
          value={wish}
          onChange={(event) => setWish(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
            event.preventDefault();
            send(wish);
          }}
        />
        <Button kind="main" type="submit" disabled={!wish.trim() || busy !== null}>
          {words.send}
        </Button>
        {left?.left != null && !signedIn()?.model && (
          <small className={styles.quiet}>{words.left(left.left)}</small>
        )}
      </form>
      <Which credit={left?.credit ?? false} />
      <Quiet>{words.learns}</Quiet>
      <details className={styles.different}>
        <summary>{words.out}</summary>
        <p>{words.outSays}</p>
        <Button
          onClick={() => {
            forget();
            out();
          }}
        >
          {words.out}
        </Button>
      </details>
    </div>
  );
}

function Said({ entry, talk, out }: { entry: Entry; talk: Conversation; out: () => void }) {
  const { draft } = useDesk();
  const steps = useSyncExternalStore(
    (changed) => draft.on(changed),
    () => draft.steps,
    () => draft.steps,
  );
  if (entry.who === 'me') return <p dir="auto">{entry.says}</p>;
  if (entry.who === 'fault')
    return (
      <Failed
        happened={entry.says}
        act={
          entry.signIn
            ? {
                says: words.signIn,
                do: () => {
                  forget();
                  out();
                },
              }
            : { says: says.again, do: () => void talk.send(entry.wish) }
        }
      />
    );
  const undone = new Set(steps.map((step) => step.undoes));
  const lines = steps.filter((step) => entry.refs.includes(step.ref));
  const still = lines.filter((step) => !undone.has(step.n));
  return (
    <>
      {entry.says && <p dir="auto">{entry.says}</p>}
      {lines.length > 0 && (
        <ul className={styles.lines}>
          {lines.map((step) => (
            <li key={step.ref} data-undone={undone.has(step.n) || undefined}>
              <span>{step.says}</span>
              {!undone.has(step.n) && (
                <Button kind="quiet" onClick={() => draft.undo(step.ref)}>
                  {says.turn.one}
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      {still.length > 1 && (
        <Button onClick={() => draft.undo(still.at(-1)?.ref, { whole: true })}>
          {says.turn.all}
        </Button>
      )}
      {entry.left.length > 0 && <Quiet>{says.turn.left(entry.left.length)}</Quiet>}
      {entry.model && <Quiet>{words.by(modelName(entry.model))}</Quiet>}
    </>
  );
}

/** The free one by itself; whoever has credit there may choose. */
function Which({ credit }: { credit: boolean }) {
  const [model, setModel] = useState(() => signedIn()?.model ?? FREE);
  const [list, setList] = useState<readonly Model[]>([]);
  const [find, setFind] = useState('');
  if (!credit) return null;
  const pick = (id: string) => {
    choose(id);
    setModel(id);
  };
  const near = find.trim().toLowerCase();
  const found = near
    ? list.filter((one) => `${one.name} ${one.id}`.toLowerCase().includes(near)).slice(0, 8)
    : [];
  return (
    <details
      className={styles.different}
      onToggle={(event) => {
        if (event.currentTarget.open && list.length === 0) void models().then(setList);
      }}
    >
      <summary>
        {words.model}: {model === FREE ? words.free : modelName(model)}
      </summary>
      <p>{words.better}</p>
      <Field
        label={words.find}
        value={find}
        onChange={(event) => setFind(event.target.value)}
        placeholder="Claude, GPT, Gemini, Kimi"
      />
      <ul className={styles.wishes}>
        {[{ id: FREE, name: words.free }, ...found].map((one) => (
          <li key={one.id}>
            <button type="button" aria-pressed={one.id === model} onClick={() => pick(one.id)}>
              {one.name}
            </button>
          </li>
        ))}
      </ul>
    </details>
  );
}
