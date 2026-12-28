'use client';

import type { Page } from '@hrizzup/page';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, IconButton } from '@/components/ui/button.tsx';
import { Dialog } from '@/components/ui/dialog.tsx';
import { Icon } from '@/components/ui/icons.tsx';
import { Empty, Failed, Wait } from '@/components/ui/states.tsx';
import { Tag } from '@/components/ui/tag.tsx';
import { TextArea } from '@/components/ui/text-area.tsx';
import { toast } from '@/components/ui/toast.ts';
import { people } from '@/content/words/people.ts';
import { says } from '@/content/words/studio.ts';
import { ask, type Meeting, type Talk } from '../calls.ts';
import { whenOf } from '../days.ts';
import { Lost } from '../lost.tsx';
import type { Start } from '../open.ts';
import { Met } from './met.tsx';
import styles from './people.module.css';
import { makeRoom } from './stands.ts';
import { pieces } from './words-with-links.ts';

const words = people.pile;

/** Who wrote, newest on top. One message, then it is the other's turn: nobody is left with a heap of them. */
export function Pile({ id, start }: { id: string; start: Start }) {
  const router = useRouter();
  const [talks, setTalks] = useState<readonly Talk[] | null>(null);
  const [meetings, setMeetings] = useState<readonly Meeting[]>([]);
  const [lost, setLost] = useState('');

  const load = useCallback(async () => {
    const answer = await ask('talk.pile', {});
    setLost(answer.ok ? '' : answer.why);
    if (!answer.ok) return;
    setTalks(answer.talks);
    setMeetings(answer.meetings);
  }, []);
  useEffect(() => {
    void load();
    const look = () => {
      if (!document.hidden) void load();
    };
    document.addEventListener('visibilitychange', look);
    return () => document.removeEventListener('visibilitychange', look);
  }, [load]);

  const put = (talk: Talk) =>
    setTalks((all) => (all ?? []).map((one) => (one.id === talk.id ? talk : one)));
  const drop = (id: string) => setTalks((all) => (all ?? []).filter((one) => one.id !== id));

  return (
    <div className={styles.all}>
      <header className={styles.head}>
        <IconButton
          label={says.toPage}
          icon={<Icon name="back" />}
          onClick={() => router.push('/studio')}
        />
        <h1>{words.title}</h1>
        <Button kind="quiet" href="/studio/code">
          {people.met.show}
        </Button>
      </header>
      <main className={styles.main}>
        <p className={styles.lead}>{words.lead}</p>
        {lost && talks === null ? (
          <Lost why={lost} again={() => void load()} />
        ) : talks === null ? (
          <Wait says={says.wait} />
        ) : (
          <>
            {meetings.length > 0 && (
              <Met
                meetings={meetings}
                kind={start.page.kind}
                change={setMeetings}
                again={load}
                stands={() => makeRoom(id, start)}
              />
            )}
            {talks.length > 0 ? (
              <ul className={styles.pile}>
                {talks.map((talk) => (
                  <li key={talk.id}>
                    <Card talk={talk} put={put} drop={() => drop(talk.id)} />
                  </li>
                ))}
              </ul>
            ) : meetings.length === 0 ? (
              <Empty
                title={words.empty}
                says={words.emptySays}
                act={{ says: words.emptyAct, href: '/studio/links' }}
              />
            ) : null}
          </>
        )}
      </main>
    </div>
  );
}

function Card({ talk, put, drop }: { talk: Talk; put: (talk: Talk) => void; drop: () => void }) {
  const { name, notes, turn, fresh, page, reach } = talk;
  const [answers, setAnswers] = useState(false);
  const [text, setText] = useState('');
  const [wait, setWait] = useState(false);
  const [wrong, setWrong] = useState('');
  const [sure, setSure] = useState<'throw' | 'block' | null>(null);

  const send = async () => {
    if (!text.trim() || wait) return;
    setWait(true);
    setWrong('');
    const answer = await ask('talk.answer', { talk: talk.id, says: text.trim() });
    setWait(false);
    if (!answer.ok) return setWrong(answer.says || says.lost);
    put(answer.talk);
    setText('');
    setAnswers(false);
    toast({ says: words.sent });
  };
  const does = async (what: 'throw' | 'block') => {
    setSure(null);
    const answer =
      what === 'throw'
        ? await ask('talk.throw', { talk: talk.id })
        : await ask('talk.block', { talk: talk.id, on: true });
    if (!answer.ok) return setWrong(answer.says || says.lost);
    drop();
    if (what === 'block')
      toast({
        says: words.blocked(name),
        act: {
          says: words.unblock,
          do: () => void ask('talk.block', { talk: talk.id, on: false }),
        },
      });
  };
  return (
    <article className={styles.card} data-fresh={fresh || undefined}>
      <header>
        <h2 dir="auto">{name}</h2>
        {fresh && <Tag isNew>{words.fresh}</Tag>}
        <small>{whenOf(notes.at(-1)?.at ?? '')}</small>
      </header>
      <ol>
        {notes.slice(-4).map((note) => (
          <li key={note.id} data-mine={note.mine || undefined}>
            {note.mine && <small>{words.you}</small>}
            {note.about && <small dir="auto">{people.write.about(note.about)}</small>}
            <Words text={note.says} />
          </li>
        ))}
      </ol>
      {(page || reach) && (
        <p className={styles.ways}>
          {page && (
            <a href={page} target="_blank" rel="noopener">
              {words.page}
            </a>
          )}
          {reach && <Reach at={reach} />}
        </p>
      )}
      {wrong && <Failed happened={wrong} />}
      {answers ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void send();
          }}
        >
          <TextArea
            label={words.answerField(name)}
            most={500}
            rows={3}
            autoFocus
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
          <div className={styles.acts}>
            <Button kind="main" type="submit" wait={wait} disabled={!text.trim()}>
              {words.send}
            </Button>
            <Button kind="quiet" onClick={() => setAnswers(false)}>
              {says.close}
            </Button>
          </div>
        </form>
      ) : (
        <div className={styles.acts}>
          {turn === 'mine' ? (
            <Button
              onClick={() => {
                setAnswers(true);
                if (fresh) {
                  put({ ...talk, fresh: false });
                  void ask('talk.seen', { talk: talk.id });
                }
              }}
            >
              {words.answer}
            </Button>
          ) : (
            <p className={styles.quiet}>{words.turn(name)}</p>
          )}
          <Button kind="quiet" onClick={() => setSure('throw')}>
            {words.throw}
          </Button>
          <Button kind="quiet" onClick={() => setSure('block')}>
            {words.block}
          </Button>
        </div>
      )}
      {sure && (
        <Dialog
          open
          onClose={() => setSure(null)}
          title={sure === 'throw' ? words.throwAsk : words.blockAsk(name)}
          act={{
            says: sure === 'throw' ? words.throw : words.block,
            do: () => void does(sure),
          }}
        >
          {sure === 'throw' ? words.throwSays(name) : words.blockSays}
        </Dialog>
      )}
    </article>
  );
}

/** A way to reach somebody, as they typed it: a mail address or a phone number becomes one to tap. */
function Reach({ at }: { at: string }) {
  const mail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(at);
  const phone = /^\+?[\d\s()/.-]{6,20}$/.test(at);
  if (!mail && !phone) return <span dir="auto">{at}</span>;
  return <a href={mail ? `mailto:${at}` : `tel:${at.replace(/[^\d+]/g, '')}`}>{at}</a>;
}

/** Links in a message are words until they are tapped; then it says first where they lead. */
function Words({ text }: { text: string }) {
  const [to, setTo] = useState<URL | null>(null);
  const away = useRef<HTMLAnchorElement>(null);
  return (
    <>
      <p dir="auto" className={styles.words}>
        {pieces(text).map(({ at, says: said, url }) =>
          url ? (
            <button key={at} type="button" onClick={() => setTo(url)}>
              {said}
            </button>
          ) : (
            said
          ),
        )}
      </p>
      {to && (
        <>
          <a
            ref={away}
            href={to.href}
            target="_blank"
            rel="noopener noreferrer nofollow ugc"
            hidden
          >
            {to.host}
          </a>
          <Dialog
            open
            onClose={() => setTo(null)}
            title={words.leads(to.host)}
            keep={words.stay}
            act={{
              says: words.open,
              kind: 'main',
              do: () => {
                away.current?.click();
                setTo(null);
              },
            }}
          />
        </>
      )}
    </>
  );
}
