'use client';

import type { Idea } from '@hrizzup/brain';
import type { Json } from '@hrizzup/page';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button.tsx';
import { Field } from '@/components/ui/field.tsx';
import { TextArea } from '@/components/ui/text-area.tsx';
import { fieldWords } from '@/content/words/studio-fields.ts';
import { ideas as words } from '@/content/words/studio-ideas.ts';
import { useDesk } from '../desk.ts';
import type { Hours } from '../hours.ts';
import { HoursEdit } from '../hours-edit.tsx';
import { asLink } from '../links.ts';

/** The one thing an idea doesn't know, asked where the idea stands. What is typed shows at once. */
export function Answer({
  asks,
  change,
  busy,
}: {
  asks: NonNullable<Idea['asks']>;
  /** Undefined while there is no answer. */
  change: (to: Json | undefined) => void;
  busy: (on: boolean) => void;
}) {
  const { bring } = useDesk();
  const file = useRef<HTMLInputElement>(null);
  const [text, setText] = useState('');
  const [hours, setHours] = useState<Hours | undefined>();
  const [wrong, setWrong] = useState(false);
  const write = (to: string, as: (text: string) => Json | undefined = (one) => one) => {
    setText(to);
    setWrong(false);
    change(to.trim() ? as(to.trim()) : undefined);
  };
  switch (asks.takes) {
    case 'hours':
      return (
        <HoursEdit
          value={hours}
          change={(to) => {
            setHours(to);
            change(to as Json | undefined);
          }}
        />
      );
    case 'picture':
      return (
        <>
          <p>{asks.ask}</p>
          <input
            ref={file}
            type="file"
            accept="image/*"
            hidden
            onChange={async (event) => {
              const chosen = Array.from(event.target.files ?? []).slice(0, 1);
              if (chosen.length === 0) return;
              busy(true);
              const [one] = await bring(chosen);
              busy(false);
              if (one) change(one.id);
            }}
          />
          <Button onClick={() => file.current?.click()}>{words.photo}</Button>
        </>
      );
    case 'list':
      return (
        <TextArea
          label={asks.ask}
          help={words.lines}
          rows={3}
          value={text}
          onChange={(event) =>
            write(event.target.value, (to) =>
              to
                .split('\n')
                .map((one) => one.trim())
                .filter(Boolean),
            )
          }
        />
      );
    case 'words':
      return (
        <TextArea
          label={asks.ask}
          rows={2}
          most={600}
          value={text}
          onChange={(event) => write(event.target.value)}
        />
      );
    case 'link':
    case 'song':
      return (
        <Field
          label={asks.ask}
          inputMode="url"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="https://"
          value={text}
          wrong={wrong ? fieldWords.fields.notALink : undefined}
          onChange={(event) => setText(event.target.value)}
          onBlur={() => {
            const link = text.trim() ? asLink(text) : '';
            setWrong(link === null);
            change(link || undefined);
          }}
        />
      );
    case 'day':
      return (
        <Field
          label={asks.ask}
          type="date"
          value={text}
          onChange={(event) => write(event.target.value)}
        />
      );
    default:
      return (
        <Field
          label={asks.ask}
          maxLength={160}
          value={text}
          onChange={(event) => write(event.target.value)}
        />
      );
  }
}
