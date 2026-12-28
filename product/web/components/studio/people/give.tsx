'use client';

import { type FormEvent, lazy, useEffect, useRef, useState } from 'react';
import { Button, IconButton } from '@/components/ui/button.tsx';
import { Dialog } from '@/components/ui/dialog.tsx';
import { Field } from '@/components/ui/field.tsx';
import { Icon } from '@/components/ui/icons.tsx';
import { Failed } from '@/components/ui/states.tsx';
import { TextArea } from '@/components/ui/text-area.tsx';
import { toast } from '@/components/ui/toast.ts';
import { people } from '@/content/words/people.ts';
import { says } from '@/content/words/studio.ts';
import { goingWords } from '@/content/words/studio-going.ts';
import { linkWords } from '@/content/words/studio-links.ts';
import { PRINTS_CODES, studioAt } from '../addresses.ts';
import { ask, type Mine } from '../calls.ts';
import { useGo } from '../go.ts';
import type { Start } from '../open.ts';
import { usePage } from '../page-of.ts';
import { patient } from '../patient.ts';
import { Quietly } from '../quietly.tsx';
import { copyText, sendLink } from '../send.ts';
import { Closed } from './closed.tsx';
import styles from './people.module.css';

const words = people.gift;
const Code = lazy(() =>
  patient(() => import('../links/code.tsx')).then((one) => ({ default: one.Code })),
);

/** Instead of Publish, when the page is for somebody: a few words, a day, then the link and what became of it. */
export function Give({
  id,
  start,
  given,
}: {
  id: string;
  start: Start;
  /** It has a link already. */
  given: Mine['gift'] | null;
}) {
  const go = useGo();
  const { opened, page, files } = usePage(id, start);

  const gift = page.gift ?? { to: '', from: '' };
  const [from, setFrom] = useState(gift.from);
  const [text, setText] = useState(gift.words ?? '');
  const [day, setDay] = useState(gift.day ?? '');
  const [link, setLink] = useState(given ? { address: given.address, state: given.state } : null);
  const [edits, setEdits] = useState(!given);
  const [wait, setWait] = useState(false);
  const [wrong, setWrong] = useState('');
  const [code, setCode] = useState(false);
  const [sure, setSure] = useState(false);

  const make = async (event: FormEvent) => {
    event.preventDefault();
    if (wait) return;
    setWait(true);
    setWrong('');
    const more = { ...(text.trim() ? { words: text.trim() } : {}), ...(day ? { day } : {}) };
    const now = { to: gift.to, from: from.trim(), ...more };
    const draft = await opened();
    draft.do([{ do: 'set', at: 'gift', to: now }], 'Wrote the words for the gift');
    await draft.sync();
    const answer = await ask('gift.make', { id, from: from.trim(), ...more });
    setWait(false);
    if (!answer.ok) return setWrong(answer.says || says.lost);
    setLink({ address: answer.address, state: answer.state });
    setEdits(false);
    window.scrollTo(0, 0);
  };

  return (
    <div className={styles.all}>
      <header className={styles.head}>
        <IconButton
          label={says.toPage}
          icon={<Icon name="back" />}
          onClick={() => go(studioAt(id))}
        />
        <h1 dir="auto">{words.title(gift.to)}</h1>
      </header>
      <main className={styles.main}>
        <div className={styles.closedSmall} aria-hidden="true">
          <Closed page={{ ...page, gift: { ...gift, from } }} files={files} small />
        </div>
        {link && !edits ? (
          <section className={styles.ready}>
            <h2 role="status">
              {link.state === 'made' ? words.ready : words.states[link.state](gift.to)}
            </h2>
            {link.state !== 'kept' && (
              <>
                <p>{words.readySays(gift.to)}</p>
                <p className={styles.address}>{link.address.replace(/^https?:\/\//, '')}</p>
                <div className={styles.acts}>
                  <Button kind="main" onClick={() => void sendLink(link.address, page.name)}>
                    {linkWords.send}
                  </Button>
                  <Button onClick={() => void copyText(link.address)}>{linkWords.copy}</Button>
                  <Button onClick={() => setCode(true)}>{linkWords.code}</Button>
                  {PRINTS_CODES && (
                    <Button href={studioAt(id, '/print')}>{says.share.print}</Button>
                  )}
                </div>
                <p className={styles.quiet}>
                  {link.state === 'made' ? words.states.made(gift.to) : words.late}
                </p>
                <div className={styles.acts}>
                  <Button kind="quiet" onClick={() => setEdits(true)}>
                    {words.change}
                  </Button>
                  <Button kind="quiet" onClick={() => setSure(true)}>
                    {words.takeBack}
                  </Button>
                </div>
              </>
            )}
          </section>
        ) : (
          <form onSubmit={make}>
            <TextArea
              label={words.words}
              placeholder={words.wordsHint}
              most={500}
              rows={4}
              value={text}
              onChange={(event) => setText(event.target.value)}
            />
            <Field
              label={words.from}
              value={from}
              maxLength={60}
              required
              autoComplete="name"
              onChange={(event) => setFrom(event.target.value)}
            />
            <Field
              label={words.day}
              type="date"
              value={day}
              onChange={(event) => setDay(event.target.value)}
            />
            {wrong && <Failed happened={wrong} safe={goingWords.going.safe} />}
            <Button
              kind="main"
              type="submit"
              full
              wait={wait}
              disabled={!from.trim() || page.things.length === 0}
            >
              {words.go}
            </Button>
          </form>
        )}
      </main>
      {code && link && (
        <Quietly>
          <Code url={link.address} name={gift.to} onClose={() => setCode(false)} />
        </Quietly>
      )}
      {sure && (
        <Dialog
          open
          onClose={() => setSure(false)}
          title={words.takeAsk}
          act={{
            says: words.takeBack,
            do: () => {
              setSure(false);
              void ask('gift.back', { id }).then((answer) => {
                if (!answer.ok) return setWrong(answer.says || says.lost);
                setLink(null);
                setEdits(true);
                toast({ says: words.taken });
              });
            },
          }}
        >
          {words.takeSays}
        </Dialog>
      )}
    </div>
  );
}
