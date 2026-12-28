'use client';

import type { Files, Page } from '@hrizzup/page';
import { lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Button, IconButton } from '@/components/ui/button.tsx';
import { Dialog } from '@/components/ui/dialog.tsx';
import { Drawer } from '@/components/ui/drawer.tsx';
import { Icon } from '@/components/ui/icons.tsx';
import { Failed } from '@/components/ui/states.tsx';
import { toast } from '@/components/ui/toast.ts';
import { says } from '@/content/words/studio.ts';
import { goingWords } from '@/content/words/studio-going.ts';
import { linkWords } from '@/content/words/studio-links.ts';
import type { Act } from '../acts.ts';
import { PRINTS, studioAt } from '../addresses.ts';
import { ask, type Finding } from '../calls.ts';
import { Comes } from '../comes.tsx';
import { useGo } from '../go.ts';
import { Learn } from '../ideas/learn.tsx';
import { useSize } from '../links/size.tsx';
import { FirstLook, SmallPage } from '../links/small-page.tsx';
import { NeedsPage } from '../needs-page.tsx';
import type { Start } from '../open.ts';
import { takeBack, usePage } from '../page-of.ts';
import { patient } from '../patient.ts';
import { copyText, sendLink } from '../send.ts';
import { arrived, neverCame } from '../travel.ts';
import { isTrial } from '../try/ids.ts';
import { useTouched } from '../use-touched.ts';
import { AddressField, addressFor } from './address.tsx';
import type { Found } from './examples.ts';
import { asSeen, emptyThings, mend } from './mend.ts';
import styles from './publish.module.css';
import { takeOut } from './without.ts';

const words = goingWords.going;

const signing = () => patient(() => import('./sign-in.tsx'));
const older = () => patient(() => import('./versions.tsx'));
const code = () => patient(() => import('../links/code.tsx'));
const SignIn = lazy(() => signing().then((it) => ({ default: it.SignIn })));
const Versions = lazy(() => older().then((it) => ({ default: it.Versions })));
const Code = lazy(() => code().then((it) => ({ default: it.Code })));

export type PublishProps = {
  id: string;
  start: Start;
  /** The page's address when it is live already. */
  address: string | null;
  /** The one address its owner has for a page like this, which it goes to without being asked. */
  own?: string | null;
  signedIn: boolean;
  siteKey: string | undefined;
  /** The site's own name in an address: `hrizzup.com`. */
  host: string;
  /** Hrizzup learns from published pages, so its switch stands here. */
  learns?: boolean;
};

/** The invented lines that still stand on the page. Only a page with elements can have any, so only that one asks. */
function useExamples(page: Page): readonly Found[] {
  const [found, setFound] = useState<readonly Found[]>([]);
  const has = page.things.some((thing) => !thing.is.startsWith('own/'));
  useEffect(() => {
    if (!has) return;
    let over = false;
    void import('./examples.ts')
      .then(({ findExamples }) => findExamples(page))
      .then((all) => !over && setFound(all))
      .catch(() => {});
    return () => {
      over = true;
    };
  }, [page, has]);
  return has ? found : [];
}

/** The last screen before others see the page: its address, how it looks in a message, what is still open, and one button. */
export function Publish({
  id,
  start,
  address,
  own = null,
  signedIn,
  siteKey,
  host,
  learns = false,
}: PublishProps) {
  const visit = useGo();
  const { draft, opened, page, files } = usePage(id, start);
  useTouched(() => void Promise.all([signing(), older(), code()]).catch(() => {}));

  const [name, setName] = useState(() => addressFor(start.page.name));
  const [signed, setSigned] = useState(signedIn);
  const [asks, setAsks] = useState(false);
  const [state, setState] = useState<'still' | 'going' | 'live'>('still');
  const [at, setAt] = useState(address);
  const [note, setNote] = useState('');
  /** Another page of theirs stands where this one is going. */
  const [instead, setInstead] = useState(false);
  /** They have an address already: one tap publishes there. */
  const [there, setThere] = useState(false);
  const [wrong, setWrong] = useState('');
  /** What the page speaks of and never arrived. Only they can say whether it goes live without that. */
  const [lost, setLost] = useState<readonly string[]>([]);
  const [found, setFound] = useState<readonly Finding[]>([]);
  const [past, setPast] = useState(false);
  const [free, setFree] = useState<boolean | null>(null);
  const examples = useExamples(page);
  const findings: Found[] = [
    ...emptyThings(page),
    ...examples,
    ...found.filter((one) => page.things.some((it) => it.id === one.id)),
  ];

  const who = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (asks) who.current?.scrollIntoView({ block: 'center' });
  }, [asks]);

  // The button stands at the foot of the screen, so what went wrong comes to where one looks.
  const why = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (wrong || lost.length > 0) why.current?.scrollIntoView({ block: 'center' });
  }, [wrong, lost]);

  // Whoever goes back to the page meanwhile isn't done with it: then nothing goes live behind their back.
  const left = useRef(false);
  useEffect(() => {
    left.current = false;
    return () => {
      left.current = true;
    };
  }, []);
  const go = async ({
    known = signed,
    replace = false,
    toOwn = there || Boolean(address || own),
  } = {}) => {
    if (!known) {
      setAsks(true);
      return;
    }
    setWrong('');
    setLost([]);
    setInstead(false);
    setState('going');
    const draft = await opened();
    // What was changed a moment ago goes live too, and so does a photo that is still on its way.
    await arrived(id);
    const gone = await neverCame(draft);
    if (left.current) return;
    if (gone.length > 0) {
      setLost(gone);
      setState('still');
      return;
    }
    await draft.sync();
    if (left.current) return;
    if (draft.live.saved !== 'yes') {
      setState('still');
      setWrong(says.lost);
      return;
    }
    const answer = await ask('page.publish', {
      id,
      ...(toOwn ? {} : { name }),
      ...(replace ? { replace } : {}),
    });
    if (answer.ok) {
      setAt(answer.address);
      setNote(answer.note ?? '');
      setState('live');
      window.scrollTo(0, 0);
      return;
    }
    setState('still');
    if (answer.why === 'sign-in') {
      setSigned(false);
      setAsks(true);
      return;
    }
    if (answer.why === 'taken') {
      setInstead(true);
      return;
    }
    setThere(answer.why === 'locked' && !toOwn);
    setFound(answer.findings ?? []);
    setWrong(answer.says || says.lost);
  };

  const goWithout = async () => {
    const draft = await opened();
    const act = takeOut(draft.page, lost);
    const ref = draft.do(act.ops, act.says);
    if (ref) toast({ says: act.says, act: { says: says.undo, do: () => takeBack(id, ref) } });
    void go();
  };

  if (isTrial(id)) {
    return (
      <div className={styles.all}>
        <header className={styles.head}>
          <IconButton
            label={says.toPage}
            icon={<Icon name="back" />}
            onClick={() => visit(studioAt(id))}
          />
          <h1>{words.title}</h1>
        </header>
        <main className={styles.main}>
          <NeedsPage />
        </main>
      </div>
    );
  }
  if (state === 'live' && at)
    return <Live id={id} page={page} files={files} address={at} note={note} />;
  const stopped = findings.some((one) => one.stop) || page.things.length === 0;

  return (
    <div className={styles.all} aria-busy={state === 'going'}>
      <header className={styles.head}>
        <IconButton
          label={says.toPage}
          icon={<Icon name="back" />}
          onClick={() => visit(studioAt(id))}
        />
        <h1>{words.title}</h1>
        <Button kind="quiet" onClick={() => setPast(true)}>
          {words.older}
        </Button>
      </header>
      <main className={styles.main}>
        <section>
          {address || own ? (
            <>
              <h2>{words.address}</h2>
              <p className={styles.address}>
                {address?.replace(/^https?:\/\//, '') ?? `${host}/${own}`}
              </p>
              {!address && <p>{words.own}</p>}
            </>
          ) : (
            <>
              <AddressField
                label={words.address}
                host={host}
                name={name}
                setName={setName}
                say={setFree}
              />
            </>
          )}
        </section>

        <section>
          <h2>{words.message}</h2>
          <div className={styles.message}>
            <div className={styles.picture} style={{ backgroundColor: page.look.colours[0] }}>
              <div aria-hidden="true">
                <FirstLook page={page} files={files} />
              </div>
              <b dir="auto" style={{ color: page.look.colours[2] }}>
                {page.name}
              </b>
            </div>
            <p>
              <b dir="auto">{page.name}</b>
              {page.line && <span dir="auto">{page.line}</span>}
              <small>{at?.replace(/^https?:\/\//, '') ?? `${host}/${own ?? name}`}</small>
            </p>
          </div>
        </section>
        {learns && (
          <section>
            <Learn id={id} />
          </section>
        )}

        {findings.length > 0 && (
          <section>
            <h2>{words.look}</h2>
            <ul className={styles.findings}>
              {findings.map((one) => {
                const act = one.act ?? mend(page, one);
                const put = async (act: Act) => {
                  const now = await opened();
                  const ref = now.do(act.ops, act.says);
                  if (!ref) return;
                  toast({ says: act.says, act: { says: says.undo, do: () => takeBack(id, ref) } });
                };
                const { keep } = one;
                return (
                  <li key={`${one.code}-${one.id}`} data-stop={one.stop || undefined}>
                    <p>{one.says}</p>
                    <div>
                      {one.code === 'empty' && one.id && (
                        <Button href={studioAt(id, '', { at: one.id, write: '1' })}>
                          {words.write}
                        </Button>
                      )}
                      {keep && <Button onClick={() => put(keep)}>{words.keep}</Button>}
                      {act ? (
                        <Button
                          {...(one.code === 'empty' ? { kind: 'quiet' as const } : {})}
                          onClick={() => put(act)}
                        >
                          {words.mend[one.code] ?? words.mend.other}
                        </Button>
                      ) : null}
                      {(one.act || !act) && (
                        <Button
                          kind={act ? 'quiet' : 'plain'}
                          href={studioAt(id, '', { at: one.id ?? '' })}
                        >
                          {words.showMe}
                        </Button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {asks && !signed && (
          <div ref={who}>
            <Comes>
              <SignIn
                siteKey={siteKey}
                next={studioAt(id, '/publish')}
                why={words.why}
                done={() => {
                  setSigned(true);
                  setAsks(false);
                  // They pressed Publish already: it goes on from there.
                  void go({ known: true });
                }}
              />
            </Comes>
          </div>
        )}
        {lost.length > 0 && (
          <div ref={why}>
            <Failed
              happened={words.without(lost.length)}
              act={{ says: words.goWithout(lost.length), do: () => void goWithout() }}
            />
          </div>
        )}
        {wrong && (
          <div ref={why}>
            <Failed
              happened={wrong}
              {...(there
                ? { act: { says: words.there, do: () => void go({ toOwn: true }) } }
                : { safe: words.safe })}
            />
          </div>
        )}
      </main>
      <footer className={styles.foot}>
        <p>{words.note}</p>
        <Button
          kind="main"
          full
          wait={state === 'going'}
          disabled={stopped || !(address || own || (free !== false && name))}
          onClick={() => void go()}
        >
          {state === 'going' ? words.going : address ? words.again : says.publish}
        </Button>
      </footer>
      <Dialog
        open={instead}
        onClose={() => setInstead(false)}
        title={words.instead}
        keep={words.insteadKeep}
        act={{ says: words.insteadAct, kind: 'main', do: () => void go({ replace: true }) }}
      >
        {words.insteadSays(`${host}/${own ?? name}`)}
      </Dialog>
      <Drawer open={past} onClose={() => setPast(false)} title={words.older}>
        {past && draft && (
          <Comes>
            <Versions draft={draft} back={() => visit(studioAt(id))} />
          </Comes>
        )}
      </Drawer>
    </div>
  );
}

function Live({
  id,
  page,
  files,
  address,
  note,
}: {
  id: string;
  page: Page;
  files: Files;
  address: string;
  /** What else they should know now, such as that their main link is closed. */
  note: string;
}) {
  const [shown, setShown] = useState(false);
  const seen = useMemo(() => asSeen(page), [page]);
  const { size, at, choose } = useSize();
  const box = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(0);
  useEffect(() => {
    const node = box.current;
    if (!node) return;
    const watch = new ResizeObserver(() => setWide(node.clientWidth));
    watch.observe(node);
    return () => watch.disconnect();
  }, []);
  return (
    <div className={styles.live}>
      <main>
        <div role="status">
          <h1>{words.live}</h1>
        </div>
        <p className={styles.address}>
          <a href={address} target="_blank" rel="noopener">
            {address.replace(/^https?:\/\//, '')}
          </a>
        </p>
        {note && <p>{note}</p>}
        <div className={styles.liveActs}>
          <Button kind="main" onClick={() => void sendLink(address, page.name)}>
            {linkWords.send}
          </Button>
          <Button onClick={() => void copyText(address)}>{linkWords.copy}</Button>
          <Button onClick={() => setShown(true)}>{linkWords.code}</Button>
        </div>
        <div className={styles.liveMore}>
          <Button href={studioAt(id, '/links')}>{says.share.choose}</Button>
          {PRINTS && <Button href={studioAt(id, '/print')}>{says.share.print}</Button>}
          <Button kind="quiet" href={studioAt(id)}>
            {says.toPage}
          </Button>
        </div>
      </main>
      <div ref={box} className={styles.livePage}>
        {choose}
        {wide > 0 && (
          <SmallPage key={size} page={seen} files={files} width={Math.min(wide, at)} at={at} />
        )}
      </div>
      {shown && (
        <Comes>
          <Code url={address} name="" onClose={() => setShown(false)} />
        </Comes>
      )}
    </div>
  );
}
