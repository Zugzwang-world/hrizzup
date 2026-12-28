'use client';

import { LIMITS } from '@hrizzup/page';
import { type ChangeEvent, useEffect, useId, useRef, useState } from 'react';
import { Button } from '@/components/ui/button.tsx';
import { Field } from '@/components/ui/field.tsx';
import { Icon } from '@/components/ui/icons.tsx';
import { Pick } from '@/components/ui/pick.tsx';
import { Slider } from '@/components/ui/slider.tsx';
import { TextArea } from '@/components/ui/text-area.tsx';
import { start } from '@/content/words/start.ts';
import { address } from './answers.ts';
import { readPhoto } from './photo.ts';
import styles from './start.module.css';
import { type Ask, type Given, isAnswered } from './way.ts';

/** The letters a name may have, and a few words. */
const NAME = 80;
const WORDS = 600;

/**
 * One question, alone on the screen, drawn from what it says about itself. An answer that needs only one tap is the way on; the others
 * have one button under them, which says "Skip this" as long as nothing is answered.
 */
export function Question({
  ask,
  given,
  fleeting = false,
  onGive,
  onNext,
}: {
  ask: Ask;
  given: Given | undefined;
  /** Their photo is too large for this browser to keep over a reload. */
  fleeting?: boolean;
  onGive: (given: Given) => void;
  /** On to the next question, with this last answer if there is one. */
  onNext: (given?: Given) => void;
}) {
  const [wrong, setWrong] = useState<string | null>(null);
  const goes = ask.as === 'one' || ask.as === 'picture' || ask.as === 'this-or-that';
  const done = isAnswered(given);
  const must = ask.skip === false;
  const many = ask.as === 'some' && ask.most && ask.most > 1 && start.most(ask.most);
  const under = [ask.says, many].filter(Boolean).join(' ');

  const form = useRef<HTMLFormElement>(null);
  const stop = (says: string) => {
    setWrong(says);
    form.current?.querySelector<HTMLElement>('[data-first]')?.focus();
  };
  const next = () => {
    if (must && !done) return stop(start.noName);
    if (ask.typed === 'link' && done && !address(given?.typed ?? '')) return stop(start.noLink);
    onNext();
  };

  return (
    <form
      ref={form}
      className={styles.question}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        next();
      }}
    >
      <header>
        <h1 tabIndex={-1} data-question={ask.id}>
          {ask.ask}
        </h1>
        {under && <p>{under}</p>}
      </header>

      {goes && (
        <Pick
          label={ask.ask}
          hideLabel
          big
          name={ask.id}
          halves={ask.as === 'this-or-that'}
          items={(ask.choices ?? []).map(({ id, says, note, picture }) => ({
            id,
            says,
            note,
            // The choice's own words stand under its picture.
            picture: picture && <img src={picture} alt="" />,
          }))}
          value={given?.picked ?? []}
          onGo={(id) => onNext({ picked: [id] })}
        />
      )}
      {ask.as === 'some' && <Some ask={ask} given={given} onGive={onGive} />}
      {ask.as === 'type' && ask.typed !== 'link' && (
        <TextArea
          label={ask.ask}
          hideLabel
          big
          rows={ask.typed === 'words' ? 3 : 1}
          most={ask.typed === 'words' ? WORDS : NAME}
          name={ask.id}
          placeholder={ask.such}
          wrong={wrong}
          dir="auto"
          value={given?.typed ?? ''}
          onChange={(event) => {
            setWrong(null);
            onGive({ typed: event.target.value });
          }}
          // A name is one line, however long it is: it wraps instead of running out of the field, and Enter goes on.
          {...(ask.typed !== 'words' && {
            enterKeyHint: 'next' as const,
            autoCapitalize: 'words',
            spellCheck: false,
            onKeyDown: (event) => {
              if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
              event.preventDefault();
              next();
            },
          })}
          data-first
        />
      )}
      {ask.as === 'type' && ask.typed === 'link' && (
        <Field
          label={ask.ask}
          hideLabel
          big
          name={ask.id}
          maxLength={2000}
          placeholder={ask.such}
          wrong={wrong}
          enterKeyHint="next"
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          value={given?.typed ?? ''}
          onChange={(event) => {
            setWrong(null);
            onGive({ typed: event.target.value });
          }}
          data-first
        />
      )}
      {ask.as === 'photo' && <OnePhoto given={given} fleeting={fleeting} onGive={onGive} />}
      {ask.as === 'between' && (
        <Slider
          label={ask.ask}
          hideLabel
          low={ask.choices?.[0]?.says ?? ''}
          high={ask.choices?.[1]?.says ?? ''}
          value={given?.at ?? 50}
          onChange={(at) => onGive({ at })}
          className={styles.between}
        />
      )}

      {(!goes || !must) && (
        <p className={styles.on}>
          {goes || (!done && !must) ? (
            <Button type={goes ? 'button' : 'submit'} onClick={goes ? () => onNext({}) : undefined}>
              {start.skip}
            </Button>
          ) : (
            <Button kind="main" type="submit">
              {start.next}
            </Button>
          )}
        </p>
      )}
    </form>
  );
}

/** Some answers to tap, and room for what isn't among them. */
function Some({
  ask,
  given,
  onGive,
}: {
  ask: Ask;
  given: Given | undefined;
  onGive: (given: Given) => void;
}) {
  const [typed, setTyped] = useState('');
  const own = given?.own ?? [];
  const picked = given?.picked ?? [];
  const mine = (word: string) => `own:${word}`;
  // With only one to take, another one takes its place; with more, the rest wait until one is taken back.
  const single = ask.most === 1;
  const full = !single && ask.most !== undefined && picked.length + own.length >= ask.most;
  const add = () => {
    const word = typed.trim().replace(/\s+/g, ' ');
    setTyped('');
    if (!word || full) return;
    // Typing what stands there already chooses it.
    const same = ask.choices?.find(({ says }) => says.toLowerCase() === word.toLowerCase());
    if (single) onGive(same ? { picked: [same.id] } : { own: [word] });
    else if (same) onGive({ own, picked: [...picked.filter((id) => id !== same.id), same.id] });
    else if (!own.includes(word)) onGive({ picked, own: [...own, word] });
  };
  // The field goes once there is no room left. Whoever was typing in it stands on the way on, not nowhere.
  const some = useRef<HTMLDivElement>(null);
  const typing = useRef(false);
  useEffect(() => {
    if (!full || !typing.current) return;
    typing.current = false;
    some.current?.closest('form')?.querySelector<HTMLElement>('button[type=submit]')?.focus();
  }, [full]);
  return (
    <div className={styles.some} ref={some}>
      <Pick
        label={ask.ask}
        hideLabel
        name={ask.id}
        many={!single}
        most={ask.most}
        items={[
          ...(ask.choices ?? []).map(({ id, says, note }) => ({ id, says, note })),
          ...own.map((word) => ({ id: mine(word), says: word })),
        ]}
        value={[...picked, ...own.map(mine)]}
        onChange={(value) =>
          onGive({
            picked: value.filter((id) => ask.choices?.some((choice) => choice.id === id)),
            own: own.filter((word) => value.includes(mine(word))),
          })
        }
      />
      {ask.own && !full && (
        <div className={styles.add}>
          <TextArea
            label={start.own}
            name={`${ask.id}-own`}
            // One word or a whole sentence: the field grows with it, and says when there is little room left.
            rows={1}
            most={LIMITS.said}
            enterKeyHint="done"
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            onKeyDown={(event) => {
              // Enter adds it; on an empty field it goes on, as everywhere else.
              if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
              event.preventDefault();
              if (typed.trim()) add();
              else event.currentTarget.form?.requestSubmit();
            }}
            onFocus={() => {
              typing.current = true;
            }}
            onBlur={() => {
              typing.current = false;
              add();
            }}
          />
          {typed.trim() && <Button onClick={add}>{start.add}</Button>}
        </div>
      )}
    </div>
  );
}

function OnePhoto({
  given,
  fleeting,
  onGive,
}: {
  given: Given | undefined;
  fleeting: boolean;
  onGive: (given: Given) => void;
}) {
  const id = useId();
  const [state, setState] = useState<'wait' | 'wrong' | null>(null);
  const choose = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setState('wait');
    try {
      const photo = await readPhoto(file);
      onGive({ photo });
      setState(null);
    } catch {
      setState('wrong');
    }
  };
  const photo = given?.photo;
  return (
    <div className={styles.photo}>
      {photo && (
        <img src={photo.url} width={photo.wide} height={photo.tall} alt={start.yourPhoto} />
      )}
      <label
        className={photo ? styles.otherPhoto : styles.choosePhoto}
        aria-busy={state === 'wait' || undefined}
      >
        {!photo && <Icon name="photo" size={32} />}
        {photo ? start.otherPhoto : start.photo}
        <input
          type="file"
          accept="image/*"
          onChange={choose}
          aria-describedby={state === 'wrong' ? `${id}-wrong` : undefined}
        />
      </label>
      <p id={`${id}-wrong`} className={styles.wrong} aria-live="polite">
        {state === 'wrong' ? start.noPhoto : photo && fleeting && start.fleeting}
      </p>
    </div>
  );
}
