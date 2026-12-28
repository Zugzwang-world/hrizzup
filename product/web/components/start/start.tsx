'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Button, IconButton } from '@/components/ui/button.tsx';
import { Icon } from '@/components/ui/icons.tsx';
import { Failed, Wait } from '@/components/ui/states.tsx';
import { start } from '@/content/words/start.ts';
import { crossOut, run, type Told } from './answers.ts';
import { type Kept, keep, kept } from './keep.ts';
import { Question } from './question.tsx';
import styles from './start.module.css';
import { type Given, isAnswered, route, settle, type Way } from './way.ts';

/** Whole pages are drawn only at the end, so what draws them comes while the questions are answered, not before the first one stands there. */
function useThree() {
  const [Three, setThree] = useState<typeof import('./three.tsx').Three>();
  const [missed, setMissed] = useState(false);
  const fetchThree = useCallback(async () => {
    setMissed(false);
    try {
      const { Three: come } = await import('./three.tsx');
      setThree(() => come);
    } catch {
      setMissed(true);
    }
  }, []);
  return { Three, missed, fetchThree };
}

/** The two screens that aren't questions. */
const RESULT = 'you';
const PAGES = 'pages';

/**
 * Coming in: a way's questions one after another, what they come to, then three pages to choose from. Where somebody stands is in the
 * address (`#name`), so the browser's own back works, and every answer is kept in this tab from the first letter on.
 */
export function Start({ way, home }: { way: Way; home: string }) {
  const first = way.asks[0]?.id ?? PAGES;
  const [at, setAt] = useState(first);
  const [has, setHas] = useState<Kept>({ givens: {}, round: 0 });
  const now = useRef(has);
  const screen = useRef<HTMLElement>(null);
  const moved = useRef(false);
  // The first question stands there at once; only the ones after it come in.
  const [comes, setComes] = useState(false);
  const [keeps, setKeeps] = useState<ReturnType<typeof keep>>('all');

  const { Three, missed, fetchThree } = useThree();

  const save = useCallback(
    (next: Kept) => {
      now.current = next;
      setHas(next);
      setKeeps(keep(way.id, next));
    },
    [way.id],
  );

  // The address and the tab say where somebody was. Only the browser knows them, so they come right after the first picture.
  useEffect(() => {
    const before = kept(way.id);
    if (before) save(before);
    const stand = () => {
      moved.current = true;
      setComes(true);
      const { givens } = now.current;
      const ends = run(way, givens).result ? [RESULT, PAGES] : [PAGES];
      setAt(settle(way, givens, window.location.hash.slice(1) || first, ends));
    };
    if (window.location.hash) stand();
    window.addEventListener('popstate', stand);
    return () => window.removeEventListener('popstate', stand);
  }, [way, first, save]);

  // A new screen begins at its top, with its question read out or its field ready to type in.
  // biome-ignore lint/correctness/useExhaustiveDependencies: `at` is what makes it a new screen.
  useLayoutEffect(() => {
    const field = screen.current?.querySelector<HTMLElement>('[data-first]');
    if (!moved.current) {
      // Just arrived: a keyboard may type at once, a phone isn't covered by its keys before anything was read.
      if (window.matchMedia('(pointer: fine)').matches) field?.focus({ preventScroll: true });
      return;
    }
    window.scrollTo(0, 0);
    (field ?? screen.current?.querySelector<HTMLElement>('h1'))?.focus({ preventScroll: true });
  }, [at]);

  // Whoever comes straight here, or got no answer before, asks for it now.
  useEffect(() => {
    if (at === PAGES && !Three) void fetchThree();
  }, [at, Three, fetchThree]);

  const go = (to: string) => {
    if (to === at) return;
    moved.current = true;
    const deep = Number(window.history.state?.startDeep ?? 0) + 1;
    window.history.pushState({ startDeep: deep }, '', `#${to}`);
    setComes(true);
    setAt(to);
  };

  const passed = route(way, has.givens);
  const back = () => {
    if (window.history.state?.startDeep) return window.history.back();
    const before =
      passed[passed.indexOf(at) - 1] ?? (at === PAGES || at === RESULT ? passed.at(-1) : null);
    if (!before) return window.location.assign(home);
    moved.current = true;
    window.history.replaceState(null, '', `#${before}`);
    setAt(before);
  };

  const next = (given?: Given) => {
    if (!Three) void fetchThree();
    const givens = given ? { ...now.current.givens, [at]: given } : now.current.givens;
    if (given) save({ ...now.current, givens });
    const on = route(way, givens);
    const after = on[on.indexOf(at) + 1];
    go(after ?? (run(way, givens).result ? RESULT : PAGES));
  };

  const ask = way.asks.find(({ id }) => id === at);
  const { answers, files, told, result } = run(way, has.givens);
  const step = passed.indexOf(at) + 1;

  return (
    <main
      ref={screen}
      className={styles.start}
      data-page="start"
      data-at={at}
      data-comes={comes || undefined}
    >
      <div className={styles.top}>
        <IconButton
          label={step === 1 ? start.close : start.back}
          icon={<Icon name={step === 1 ? 'close' : 'back'} />}
          onClick={back}
        />
        {ask && (
          <progress
            className={styles.far}
            value={step}
            max={passed.length + 1}
            aria-label={start.far(step, passed.length)}
          />
        )}
      </div>

      {ask && (
        <Question
          key={ask.id}
          ask={ask}
          given={has.givens[ask.id]}
          fleeting={keeps !== 'all'}
          onGive={(given) =>
            save({ ...now.current, givens: { ...now.current.givens, [ask.id]: given } })
          }
          onNext={next}
        />
      )}

      {at === RESULT && result && (
        <section className={styles.result}>
          {result.picture && <img src={result.picture} alt="" />}
          <div>
            <h1 tabIndex={-1}>{result.title}</h1>
            <p>{result.says}</p>
            <p className={styles.on}>
              <Button
                kind="main"
                onClick={() => {
                  save({ ...now.current, notMe: false });
                  go(PAGES);
                }}
              >
                {start.result.yes}
              </Button>
              <Button
                onClick={() => {
                  save({ ...now.current, notMe: true });
                  go(PAGES);
                }}
              >
                {start.result.no}
              </Button>
            </p>
          </div>
        </section>
      )}

      {at === PAGES && Three && isAnswered({ typed: answers.name }) && (
        <Three
          answers={answers}
          files={files}
          told={told}
          round={has.round}
          onOthers={() => save({ ...now.current, round: now.current.round + 1 })}
          onCross={(one: Told) =>
            save({ ...now.current, givens: crossOut(now.current.givens, one) })
          }
        />
      )}
      {at === PAGES &&
        !Three &&
        (missed ? (
          <Failed
            happened={start.three.missed}
            safe={start.three.safe}
            act={{ says: start.three.again, do: fetchThree }}
          />
        ) : (
          <Wait says={start.three.coming} />
        ))}
    </main>
  );
}
