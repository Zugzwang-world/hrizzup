'use client';

import { type Page, same } from '@hrizzup/page';
import { type Answer, answered, type Dealt, deal, wants } from '@hrizzup/remix';
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/button.tsx';
import { TextArea } from '@/components/ui/text-area.tsx';
import { words } from '@/content/words/remix.ts';
import styles from './deck.module.css';
import type { Acts } from './dials.tsx';
import type { Drawing } from './pictures.tsx';
import { shelf, withCards, withRecords } from './shelf.ts';
import { useSwipe } from './use-swipe.ts';
import { useRecords } from './ways.tsx';

/** One hand for as long as the window is open: a card that was seen comes again only when all the others have been. */
const hand = { seed: '', shown: [] as string[] };

type Held = { card: Dealt; base: Page; room: string };

/**
 * A pile of cards, each with one sentence that does something to the page the moment it is drawn. Nothing is kept before somebody
 * keeps it. The next card takes the place of this one, never on top of it. A few cards ask for something only a person can bring.
 */
export function Deck({
  page,
  step,
  show,
  files,
  bring,
  see,
  seed,
  room = '',
}: Acts &
  Pick<Drawing, 'files' | 'room'> & {
    page: Page;
    /** Opens the way to add a photo or a drawing. Without it such a card is only an idea to take along. */
    bring?: ((what: 'photo' | 'drawing') => void) | undefined;
    /** Brings what a card touched into sight, if the page and the pile don't move together. */
    see?: ((id: string) => void) | undefined;
    /** The order of the pile. Without one everybody gets their own. */
    seed?: string;
  }) {
  const title = useId();
  const records = useRecords(page);
  const ready = useShelfFor(page, records);
  const [held, setHeld] = useState<Held | null>(null);
  const [did, setDid] = useState<'kept' | 'gone' | 'none' | null>(null);
  // the page has gone on by itself: what a card showed was for another one. A card that asks stays, with what is written on it.
  if (held && (held.room !== room || (held.base !== page && isOver(held, page)))) setHeld(null);

  const does = useRef({ show, see });
  does.current = { show, see };
  useEffect(() => {
    if (!held?.card.ops.length) return;
    const { ops, line, on } = held.card;
    does.current.show?.({ ops: [...ops], says: line });
    // once it is drawn
    const later = requestAnimationFrame(() => on && does.current.see?.(on));
    return () => {
      cancelAnimationFrame(later);
      does.current.show?.(null);
    };
  }, [held]);

  const draw = () => {
    if (!ready) return;
    hand.seed ||= seed ?? crypto.randomUUID();
    const card = deal(page, shelf, { ...hand, files, room });
    if (!card) return setDid('none');
    hand.shown.push(card.id);
    setDid(null);
    setHeld({ card, base: page, room });
  };
  const away = (now: 'kept' | 'gone') => {
    show?.(null);
    setHeld(null);
    setDid(now);
  };
  const keep = (all: { ops: Dealt['ops'] }, how?: { idea: boolean }) => {
    if (!held) return;
    away('kept');
    step({ ops: [...all.ops], says: held.card.line }, how);
  };
  const swipe = useSwipe(draw);

  // the button that was pressed may be gone with its work: the one for the next card has the keyboard then
  const next = useRef<HTMLButtonElement>(null);
  const had = useRef(false);
  useLayoutEffect(() => {
    if (had.current && document.activeElement === document.body)
      next.current?.focus({ preventScroll: true });
    had.current = false;
  });

  const { card } = held ?? {};
  const asks = card?.asks;
  return (
    <section
      className={styles.deck}
      aria-labelledby={title}
      onClickCapture={() => {
        had.current = true;
      }}
    >
      <h3 id={title}>{words.deck.title}</h3>
      <div className={styles.pile} role="status" {...swipe}>
        <div key={card?.id ?? 'pile'} className={styles.card} data-back={!card || undefined}>
          <p>{card?.says ?? words.deck[did ?? 'says']}</p>
          {card?.hint ? <small>{card.hint}</small> : null}
        </div>
      </div>
      {card && (asks === 'words' || asks === 'entry') ? (
        <Write
          key={card.id}
          ask={words.deck.asks[asks]}
          put={(text) => {
            const answer: Answer | undefined = answered(page, shelf, card, text, { room });
            if (answer?.ok) keep(answer, { idea: false });
            return answer?.ok === true;
          }}
        />
      ) : null}
      <div className={styles.foot}>
        {card?.ops.length ? (
          <>
            <Button kind="main" onClick={() => keep(card)}>
              {words.deck.keep}
            </Button>
            <Button onClick={() => away('gone')}>{words.deck.back}</Button>
          </>
        ) : null}
        {bring && (asks === 'photo' || asks === 'drawing') ? (
          <Button kind="main" onClick={() => bring(asks)}>
            {words.deck.asks[asks]}
          </Button>
        ) : null}
        <Button
          ref={next}
          kind={card ? 'quiet' : 'main'}
          aria-disabled={!ready || undefined}
          onClick={draw}
        >
          {card || did === 'kept' || did === 'gone' ? words.deck.another : words.deck.draw}
        </Button>
      </div>
    </section>
  );
}

const isOver = ({ card, base }: Held, page: Page): boolean =>
  card.ops.length
    ? !same(base, page)
    : card.on !== undefined && !page.things.some((one) => one.id === card.on);

/** What a few cards ask for: one sentence, or one more thing in a list. */
function Write({ ask, put }: { ask: string; put: (text: string) => boolean }) {
  const [text, setText] = useState('');
  const [wrong, setWrong] = useState(false);
  return (
    <form
      className={styles.write}
      onSubmit={(event) => {
        event.preventDefault();
        if (text.trim()) setWrong(!put(text.trim()));
      }}
    >
      <TextArea
        label={ask}
        rows={2}
        most={300}
        value={text}
        wrong={wrong ? words.deck.wrong : undefined}
        onChange={({ target }) => setText(target.value)}
      />
      <Button type="submit" kind="main">
        {words.deck.put}
      </Button>
    </form>
  );
}

/** The records a card may need that takes something from the shelf for a list. Nobody waits for them. */
function useShelfFor(page: Page, records: boolean): boolean {
  const lists = useMemo(
    () => page.things.filter((one) => JSON.stringify(one.fill ?? null).includes('"lists/')),
    [page],
  );
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!records) return;
    let left = false;
    void withCards()
      .then(() => !left && setReady(true))
      .then(() =>
        withRecords(lists.slice(0, 3).flatMap(({ id }) => wants(page, shelf, id).slice(0, 8))),
      )
      .catch(() => !left && setReady(true));
    return () => {
      left = true;
    };
  }, [records, page, lists]);
  return ready;
}
