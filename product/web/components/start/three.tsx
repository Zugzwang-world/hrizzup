'use client';

import { firstPages } from '@hrizzup/first';
import type { FileFacts, Page } from '@hrizzup/page';
import { useEffect, useRef, useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Button, IconButton } from '@/components/ui/button.tsx';
import { Icon } from '@/components/ui/icons.tsx';
import { Failed, Wait } from '@/components/ui/states.tsx';
import { Tag } from '@/components/ui/tag.tsx';
import { start } from '@/content/words/start.ts';
import type { Answers, Told } from './answers.ts';
import { type Begun, begin } from './begin.ts';
import styles from './start.module.css';

const PLACES = [0, 1, 2] as const;

/** How far a finger goes sideways before it means the next page, in pixels. */
const SWIPE = 56;

/**
 * Three whole pages to choose from. On a laptop they stand beside each other; on a phone one fills the screen, and a swipe or the two
 * arrows bring the next. What was understood stands under them, and crossing something out changes all three.
 */
export function Three({
  answers,
  files,
  told,
  round,
  onOthers,
  onCross,
}: {
  answers: Answers;
  files: Readonly<Record<string, FileFacts>>;
  told: readonly Told[];
  round: number;
  onOthers: () => void;
  onCross: (one: Told) => void;
}) {
  const [pages, setPages] = useState<readonly Page[] | null>(null);
  const [at, setAt] = useState(0);
  const [taken, setTaken] = useState<number | null>(null);
  // What went wrong with one of them: it couldn't be kept, or it is kept and a photo is missing.
  const [wrong, setWrong] = useState<{ place: number; says: string; begun?: Begun } | null>(null);
  // What the pages are made of comes over the line, and that can break.
  const [lost, setLost] = useState(false);
  const [tries, setTries] = useState(0);
  const finger = useRef<{ x: number; y: number } | null>(null);
  const head = useRef<HTMLHeadingElement>(null);
  const words = start.three;

  // The answers are made anew at every change of the screen, so what they say decides, not the object.
  const asked = JSON.stringify([answers, round]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: `asked` stands for the answers, their photos and the round, `tries` for asking once more.
  useEffect(() => {
    let wanted = true;
    firstPages({ told: {}, ...answers }, files, round).then(
      (three) => {
        if (!wanted) return;
        setPages(three);
        setLost(false);
      },
      () => wanted && setLost(true),
    );
    return () => {
      wanted = false;
    };
  }, [asked, tries]);

  // It may come later than the screen it stands on: then its title is read out now.
  useEffect(() => head.current?.focus({ preventScroll: true }), []);

  // Back from the studio with the browser's own button, this screen stands as it was left: it is asked anew.
  useEffect(() => {
    const back = ({ persisted }: PageTransitionEvent) => persisted && setTaken(null);
    window.addEventListener('pageshow', back);
    return () => window.removeEventListener('pageshow', back);
  }, []);

  const take = async (place: number, keep: () => Promise<Begun>) => {
    if (taken !== null) return;
    setTaken(place);
    setWrong(null);
    try {
      const begun = await keep();
      if (!begun.again) return window.location.assign(begun.to);
      setWrong({ place, says: words.lost, begun });
    } catch (error) {
      setWrong({ place, says: error instanceof Error ? error.message : String(error) });
    }
    setTaken(null);
  };
  const turn = (by: number) => setAt((now) => Math.min(2, Math.max(0, now + by)));

  return (
    <div className={styles.three}>
      <header>
        <h1 ref={head} tabIndex={-1}>
          {answers.gift ? words.gift(answers.gift.to) : words.title}
        </h1>
        <p>{words.says}</p>
      </header>

      {lost && (
        <Failed
          happened={words.missed}
          safe={words.safe}
          act={{ says: words.again, do: () => setTries((now) => now + 1) }}
        />
      )}

      <div className={styles.turn}>
        <IconButton
          label={words.before}
          icon={<Icon name="back" />}
          onClick={() => turn(-1)}
          aria-disabled={at === 0}
        />
        <span aria-live="polite">{words.page(at + 1)}</span>
        <IconButton
          label={words.after}
          icon={<Icon name="next" />}
          onClick={() => turn(1)}
          aria-disabled={at === 2}
        />
      </div>

      <div
        className={styles.pages}
        aria-busy={!pages || undefined}
        onTouchStart={({ touches }) => {
          const one = touches[0];
          finger.current = one ? { x: one.clientX, y: one.clientY } : null;
        }}
        onTouchEnd={({ changedTouches }) => {
          const one = changedTouches[0];
          const from = finger.current;
          finger.current = null;
          if (!from || !one) return;
          const x = one.clientX - from.x;
          if (Math.abs(x) > SWIPE && Math.abs(x) > 2 * Math.abs(one.clientY - from.y))
            turn(x < 0 ? 1 : -1);
        }}
      >
        {PLACES.map((place) => {
          const page = pages?.[place];
          const here = wrong?.place === place ? wrong : null;
          const again = here?.begun?.again;
          return (
            <article
              key={place}
              className={styles.page}
              data-here={place === at || undefined}
              aria-label={words.page(place + 1)}
            >
              <div className={styles.take}>
                {here && <p role="alert">{here.says}</p>}
                <Button
                  kind="main"
                  full
                  wait={taken === place}
                  aria-disabled={!page || taken !== null}
                  onClick={() => page && take(place, again ?? (() => begin(page, answers, files)))}
                >
                  {again ? words.again : words.this}
                </Button>
                {here?.begun && (
                  <Button full href={here.begun.to}>
                    {words.without}
                  </Button>
                )}
              </div>
              <div className={styles.paper} inert aria-hidden="true">
                {page && <Sheet page={page} files={files} mode="still" />}
              </div>
            </article>
          );
        })}
      </div>

      <section className={styles.know} aria-labelledby="know">
        <h2 id="know">{words.know}</h2>
        <p>{told.length ? words.cross : words.nothing}</p>
        {told.length > 0 && (
          <ul>
            {told.map((one) => (
              <li key={`${one.ask} ${one.line}`}>
                <Tag onRemove={() => onCross(one)}>{one.line}</Tag>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className={styles.others}>
        <Button
          onClick={() => {
            onOthers();
            setAt(0);
            window.scrollTo(0, 0);
          }}
        >
          {words.others}
        </Button>
      </p>
    </div>
  );
}
