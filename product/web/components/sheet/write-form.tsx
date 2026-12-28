'use client';

import { type FormEvent, useEffect, useId, useRef, useState } from 'react';
import { ask, type Talk } from '@/components/studio/calls.ts';
import { people } from '@/content/words/people.ts';
import { useCheck } from './use-check.ts';

const words = people.write;
const MOST = 500;
/** What was written before the connection went, or before the window was closed. */
const DRAFT = 'hz-write';

const kept = (to: string): string => {
  try {
    return sessionStorage.getItem(`${DRAFT}-${to}`) ?? '';
  } catch {
    return '';
  }
};
const keep = (to: string, text: string) => {
  try {
    if (text) sessionStorage.setItem(`${DRAFT}-${to}`, text);
    else sessionStorage.removeItem(`${DRAFT}-${to}`);
  } catch {
    // Then it is only as safe as the window.
  }
};

export function WriteForm({
  to,
  name,
  about,
  siteKey,
  onClose,
}: {
  to: string;
  name: string;
  about: string | null;
  siteKey: string | undefined;
  onClose: () => void;
}) {
  const box = useRef<HTMLDialogElement>(null);
  const title = useId();
  const [me, setMe] = useState<{ name: string; page: string } | null>(null);
  const [talk, setTalk] = useState<Talk | null>(null);
  const [asked, setAsked] = useState(false);
  const [text, setText] = useState(() => kept(to));
  const [thing, setThing] = useState(about);
  const [state, setState] = useState<'still' | 'sending' | 'sent'>('still');
  const [wrong, setWrong] = useState('');
  const check = useCheck(siteKey, 'talk');

  useEffect(() => {
    const node = box.current;
    if (node && !node.open) node.showModal();
    void ask('talk.mine', { to }).then((answer) => {
      if (answer.ok) {
        setMe(answer.me);
        setTalk(answer.talk);
      }
      setAsked(true);
    });
  }, [to]);

  const send = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (state === 'sending' || !text.trim()) return;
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
        setWrong(words.faults['bot-check'] ?? '');
        return;
      }
    }
    const answer = await ask('talk.send', {
      to,
      says: text.trim(),
      ...(thing ? { about: thing } : {}),
      ...(me ? {} : { name: said('name'), reach: said('reach') }),
      ...(proof ? { check: proof } : {}),
    });
    check.spent();
    if (!answer.ok) {
      setState('still');
      setWrong(words.faults[answer.why] ?? (answer.says || words.lost));
      return;
    }
    keep(to, '');
    try {
      // The way to a page of their own begins with what they wrote.
      if (!me)
        sessionStorage.setItem(
          'hz-first',
          JSON.stringify({ name: said('name'), says: text.trim() }),
        );
    } catch {
      // It begins empty then.
    }
    setTalk(answer.talk);
    setText('');
    setState('sent');
  };

  const theirs = talk?.turn === 'theirs';
  return (
    <dialog ref={box} className="hz-sheet-note" aria-labelledby={title} onClose={onClose}>
      <div>
        <header>
          <h2 id={title}>{words.to(name)}</h2>
          <button type="button" onClick={() => box.current?.close()} aria-label={words.close}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </header>
        {talk && talk.notes.length > 0 && (
          <ol>
            {talk.notes.slice(-4).map((note) => (
              <li key={note.id} data-mine={note.mine || undefined}>
                {note.about && <small dir="auto">{words.about(note.about)}</small>}
                <p dir="auto">{note.says}</p>
              </li>
            ))}
          </ol>
        )}
        {state === 'sent' ? (
          <div
            className="hz-note-sent"
            tabIndex={-1}
            ref={(node) => {
              // The button that was pressed is gone: the answer takes its place, and is read out.
              node?.focus();
            }}
          >
            <p>
              <strong>{words.sent}</strong>
            </p>
            {!me && (
              <>
                <p>{words.makeSays}</p>
                <a className="hz-write" href="/start">
                  {words.make}
                </a>
              </>
            )}
          </div>
        ) : theirs ? (
          <p>{words.their(name)}</p>
        ) : (
          <form onSubmit={send} onFocus={me || !asked ? undefined : check.begin}>
            {thing && (
              <p className="hz-note-about">
                <span dir="auto">{words.about(thing)}</span>
                <button type="button" onClick={() => setThing(null)}>
                  {words.notAbout}
                </button>
              </p>
            )}
            <label>
              <span>{talk ? words.again : words.field}</span>
              <textarea
                rows={4}
                maxLength={MOST}
                required
                value={text}
                dir="auto"
                onChange={(event) => {
                  setText(event.target.value);
                  keep(to, event.target.value);
                }}
              />
              {text.length > MOST * 0.8 && <small role="status">{MOST - text.length}</small>}
            </label>
            {me ? (
              <p>{words.from(me.name)}</p>
            ) : talk ? null : (
              <>
                <label>
                  <span>{words.name}</span>
                  <input name="name" autoComplete="name" maxLength={60} required dir="auto" />
                </label>
                <label>
                  <span>{words.reach}</span>
                  <input name="reach" autoComplete="email" maxLength={120} dir="auto" />
                  <small>{words.reachHelp}</small>
                </label>
              </>
            )}
            <div ref={check.box} />
            {wrong && (
              <p role="alert" className="hz-note-wrong">
                {wrong}
              </p>
            )}
            <button type="submit" className="hz-write" aria-busy={state === 'sending' || undefined}>
              {words.send}
            </button>
          </form>
        )}
      </div>
    </dialog>
  );
}
