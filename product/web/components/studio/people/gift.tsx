'use client';

import type { FileFacts, Page } from '@hrizzup/page';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Sheet } from '@/components/sheet/sheet.tsx';
import { Button } from '@/components/ui/button.tsx';
import { Drawer } from '@/components/ui/drawer.tsx';
import { Failed } from '@/components/ui/states.tsx';
import { people } from '@/content/words/people.ts';
import { says } from '@/content/words/studio.ts';
import { ask } from '../calls.ts';
import { AddressField } from '../publish/address.tsx';
import { SignIn } from '../publish/sign-in.tsx';
import { asWord } from '../rooms.tsx';
import { Closed, GiftWords } from './closed.tsx';
import styles from './people.module.css';

const words = people.gift;

export type GiftProps = {
  code: string;
  page: Page;
  files: Readonly<Record<string, FileFacts>>;
  signedIn: boolean;
  siteKey: string | undefined;
  host: string;
};

/** `/gift/<code>`: closed first, with a name on it. It opens in the middle, and then it is a page like any other, to keep or to look at. */
export function Gift({ code, page, files, signedIn, siteKey, host }: GiftProps) {
  const [open, setOpen] = useState<'closed' | 'opening' | 'open'>('closed');
  const [asks, setAsks] = useState(false);
  const [away, setAway] = useState(false);
  const halves = useRef<HTMLDivElement>(null);

  // Back from signing in with Google: they had opened it already and pressed Keep.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has('keep')) {
      setOpen('open');
      setAsks(true);
    }
  }, []);

  const press = () => {
    if (open !== 'closed') return;
    void ask('gift.open', { code });
    setOpen(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'open' : 'opening');
  };
  // It is one sheet until it opens, so that a tap in its very middle finds the button. Then the two halves go apart.
  useLayoutEffect(() => {
    if (open !== 'opening') return;
    const runs = Array.from(halves.current?.children ?? [], (side, at) =>
      side.animate([{ transform: 'none' }, { transform: `translateX(${at ? 101 : -101}%)` }], {
        duration: 720,
        easing: 'cubic-bezier(.6, 0, .2, 1)',
        fill: 'forwards',
      }),
    );
    let here = true;
    void Promise.allSettled(runs.map((run) => run.finished)).then(() => here && setOpen('open'));
    return () => {
      here = false;
    };
  }, [open]);
  return (
    <div className={styles.gift} data-open={open}>
      {open !== 'closed' && (
        <>
          <GiftWords page={page} files={files} />
          <Sheet
            page={page}
            files={files}
            mode="show"
            awake={open === 'open'}
            base={`/gift/${code}`}
          />
          {!away && (
            <div className={styles.giftActs}>
              <Button kind="main" onClick={() => setAsks(true)}>
                {words.keep}
              </Button>
              <Button onClick={() => setAway(true)}>{words.look}</Button>
            </div>
          )}
        </>
      )}
      {open === 'closed' && (
        <div className={styles.whole}>
          <Closed page={page} files={files} onOpen={press} />
        </div>
      )}
      {open === 'opening' && (
        <div ref={halves} className={styles.halves} aria-hidden="true">
          <div>
            <Closed page={page} files={files} />
          </div>
          <div>
            <Closed page={page} files={files} />
          </div>
        </div>
      )}
      <Drawer open={asks} onClose={() => setAsks(false)} title={words.keepTitle}>
        {asks && <Keep code={code} page={page} signedIn={signedIn} siteKey={siteKey} host={host} />}
      </Drawer>
    </div>
  );
}

function Keep({ code, page, signedIn, siteKey, host }: Omit<GiftProps, 'files'>) {
  const [signed, setSigned] = useState(signedIn);
  const [name, setName] = useState(() => asWord(page.gift?.to || page.name).slice(0, 30));
  const [free, setFree] = useState<boolean | null>(null);
  const [state, setState] = useState<'still' | 'keeping' | 'kept'>('still');
  const [wrong, setWrong] = useState('');
  const from = page.gift?.from ?? '';

  const keep = useCallback(async () => {
    setState('keeping');
    setWrong('');
    const answer = await ask('gift.keep', { code, name });
    if (answer.ok) return setState('kept');
    setState('still');
    if (answer.why === 'sign-in') return setSigned(false);
    setWrong(answer.says || says.lost);
  }, [code, name]);

  if (state === 'kept')
    return (
      <div className={styles.keep} role="status">
        <h3>{words.kept}</h3>
        <p>{words.keptSays}</p>
        <Button kind="main" full href="/studio">
          {words.toStudio}
        </Button>
      </div>
    );
  return (
    <div className={styles.keep}>
      <p>{words.keepSays(from)}</p>
      {signed ? (
        <>
          <AddressField
            label={words.keepName}
            host={host}
            name={name}
            setName={setName}
            say={setFree}
          />
          {wrong && <Failed happened={wrong} />}
          <Button
            kind="main"
            full
            wait={state === 'keeping'}
            disabled={free === false || name.length < 3}
            onClick={() => void keep()}
          >
            {words.keep}
          </Button>
        </>
      ) : (
        <SignIn
          siteKey={siteKey}
          next={`/gift/${code}?keep=1`}
          why={words.keepWhy}
          done={() => setSigned(true)}
        />
      )}
    </div>
  );
}
