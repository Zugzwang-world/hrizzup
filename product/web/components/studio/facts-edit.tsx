'use client';

import type { Facts, Json, Op } from '@hrizzup/page';
import { useState } from 'react';
import { Field } from '@/components/ui/field.tsx';
import { TextArea } from '@/components/ui/text-area.tsx';
import { fieldWords } from '@/content/words/studio-fields.ts';
import { useDesk } from './desk.ts';
import styles from './fields.module.css';
import { useWriter } from './fields.tsx';
import { HoursEdit } from './hours-edit.tsx';
import { asLink } from './links.ts';

const words = fieldWords.facts;

/** Hours, place, phone, mail: what stands behind "Hours and place", and wherever else the page shows them. */
export function FactsEdit() {
  const { page, step } = useDesk();
  const { facts } = page;
  const put = (key: keyof Facts, to: Json | undefined, line: string) => {
    const at = `facts/${key}`;
    const op: Op = to === undefined ? { do: 'cut', at } : { do: 'set', at, to };
    if (to !== undefined || facts[key] !== undefined) step({ ops: [op], says: line });
  };
  const { hours, place } = facts;
  const { changed } = words;
  return (
    <>
      <p className={styles.also}>{words.also}</p>
      <HoursEdit
        value={hours}
        change={(to) => put('hours', to as Json | undefined, changed.hours)}
      />
      {hours && (
        <>
          <Fact
            at="facts/hours/note"
            label={words.note}
            hint={words.noteHint}
            value={hours.note}
            most={120}
            line={changed.hours}
          />
          <p className={styles.also}>{words.zone(hours.zone.replaceAll('_', ' '))}</p>
        </>
      )}
      <Fact
        at="facts/place"
        label={words.place}
        hint={words.placeHint}
        value={place?.words}
        most={200}
        long
        line={changed.place}
        as={(to) => ({ ...place, words: to })}
      />
      {place && (
        <Fact
          at="facts/place/map"
          label={words.map}
          value={place.map}
          most={600}
          line={changed.place}
          check={asLink}
        />
      )}
      <Fact
        at="facts/phone"
        label={words.phone}
        value={facts.phone}
        most={40}
        line={changed.phone}
        type="tel"
      />
      <Fact
        at="facts/mail"
        label={words.mail}
        value={facts.mail}
        most={120}
        line={changed.mail}
        type="email"
      />
    </>
  );
}

/** One of them. Emptied, it is gone from the page, not left behind as nothing. */
function Fact({
  at,
  label,
  hint,
  value = '',
  most,
  long,
  line,
  type,
  as = (to) => to,
  check,
}: {
  at: string;
  label: string;
  hint?: string;
  value?: string | undefined;
  most: number;
  long?: boolean;
  line: string;
  type?: 'tel' | 'email';
  as?: (to: string) => Json;
  /** What is typed has to be this first; null when it isn't. */
  check?: (text: string) => string | null;
}) {
  const { step } = useDesk();
  const { write, done } = useWriter(at, line);
  const [own, setOwn] = useState<string | null>(null);
  const [wrong, setWrong] = useState(false);
  const shared = {
    label,
    placeholder: hint,
    value: own ?? value,
    onFocus: () => setOwn(value),
    onBlur: () => {
      const text = (own ?? value).trim();
      const good = check ? check(text) : text;
      if (text && good === null) return setWrong(true);
      if (text && check && good !== value) write(good as string, 0);
      done();
      setOwn(null);
      if (!text && value) step({ ops: [{ do: 'cut', at }], says: line });
    },
    onChange: (event: { target: { value: string } }) => {
      const text = event.target.value;
      setOwn(text);
      setWrong(false);
      if (text.trim() && !check) write(as(text.trim()));
    },
  };
  return long ? (
    <TextArea {...shared} rows={2} most={most} />
  ) : (
    <Field
      {...shared}
      maxLength={most}
      {...(type ? { type } : {})}
      {...(check ? { inputMode: 'url' as const } : {})}
      wrong={wrong ? fieldWords.fields.notALink : undefined}
    />
  );
}
