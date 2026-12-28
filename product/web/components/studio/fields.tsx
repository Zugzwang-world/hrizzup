'use client';

import { type Json, newId, type Op, type Thing } from '@hrizzup/page';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button.tsx';
import { Field as Line } from '@/components/ui/field.tsx';
import { Pick } from '@/components/ui/pick.tsx';
import { Slider } from '@/components/ui/slider.tsx';
import { Switch } from '@/components/ui/switch.tsx';
import { TextArea } from '@/components/ui/text-area.tsx';
import { says } from '@/content/words/studio.ts';
import { fieldWords } from '@/content/words/studio-fields.ts';
import { called } from './called.ts';
import { Crop } from './crop.tsx';
import { useDesk } from './desk.ts';
import styles from './fields.module.css';
import { isItsOwn } from './first-words.ts';
import { asLink, asRead, leadsTo } from './links.ts';
import { type Field, type Fields, itemFields } from './records.ts';
import { Rows } from './rows-edit.tsx';
import { alsoIn, look, sourceOf } from './source.ts';
import { useWide } from './use-wide.ts';

/** Writes one place on the page while somebody types: every change is seen, and one visit is taken back as one. */
export function useWriter(at: string, line: string) {
  const { step } = useDesk();
  const visit = useRef<string | null>(null);
  const waits = useRef<{ later: ReturnType<typeof setTimeout>; to: Json } | null>(null);
  const place = useRef({ at, line, step });

  const flush = useCallback(() => {
    const held = waits.current;
    if (!held) return;
    clearTimeout(held.later);
    waits.current = null;
    visit.current ??= newId('item');
    const { at: where, line: words, step: go } = place.current;
    go({ ops: [{ do: 'set', at: where, to: held.to }], says: words }, { of: visit.current });
  }, []);
  // A field that is asked about another thing now writes what it still holds to the old one first.
  if (place.current.at !== at) flush();
  place.current = { at, line, step };
  useEffect(() => {
    // The window closes, or the phone puts it away: what was typed a moment ago is kept.
    const hidden = () => document.hidden && flush();
    document.addEventListener('visibilitychange', hidden);
    window.addEventListener('pagehide', flush);
    return () => {
      document.removeEventListener('visibilitychange', hidden);
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, [flush]);

  return {
    write: (to: Json, wait = 250) => {
      if (waits.current) clearTimeout(waits.current.later);
      waits.current = { to, later: setTimeout(flush, wait) };
      if (wait === 0) flush();
    },
    done: () => {
      flush();
      visit.current = null;
    },
  };
}

type EditProps = {
  at: string;
  value: Json | undefined;
  /** What the element shows here as long as nobody has written anything: an example, to be changed (`first-words.ts`). */
  shows?: Json | undefined;
  field: Field;
  ask: string;
  line: string;
};

/** Marks what is only an example. Whoever goes there writes over it with the first letter, or puts the cursor in and changes it. */
const example = (value: Json | undefined, shows: Json | undefined) =>
  value === undefined && shows !== undefined ? { 'data-example': '' } : {};
/** The whole example is chosen when somebody goes there. Safari puts the cursor where the finger was a moment later, so it is chosen twice. */
export function overIt(input: HTMLInputElement | HTMLTextAreaElement): void {
  if (!('example' in input.dataset)) return;
  input.select();
  const again = () => setTimeout(() => input.select());
  input.addEventListener('pointerup', again, { once: true });
  setTimeout(() => input.removeEventListener('pointerup', again), 600);
}

const words = (value: Json | undefined) =>
  typeof value === 'string' ? value : typeof value === 'number' ? String(value) : '';

function TextEdit({
  at,
  value,
  shows,
  field,
  ask,
  line,
  first = false,
}: EditProps & { field: Extract<Field, { kind: 'text' | 'long_text' }>; first?: boolean }) {
  const { write, done } = useWriter(at, line);
  const [own, setOwn] = useState<string | null>(null);
  const now = words(value ?? shows);
  const shown = own ?? now;
  const shared = {
    label: ask,
    value: shown,
    ...example(value, shows),
    onFocus: (event: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setOwn(now);
      overIt(event.currentTarget);
    },
    onBlur: () => {
      done();
      setOwn(null);
    },
    ...(first ? { 'data-first': '' } : {}),
  };
  const long = field.kind === 'long_text' || field.max > 160;
  if (long) {
    return (
      <TextArea
        {...shared}
        most={field.max}
        onChange={(event) => {
          setOwn(event.target.value);
          write(event.target.value);
        }}
      />
    );
  }
  const left = field.max - shown.length;
  return (
    <Line
      {...shared}
      maxLength={field.max}
      help={left <= field.max * 0.2 ? fieldWords.fields.left(left) : undefined}
      onChange={(event) => {
        setOwn(event.target.value);
        write(event.target.value);
      }}
    />
  );
}

function LinkEdit({ at, value, shows, ask, line }: EditProps) {
  const { facts } = useDesk().page;
  const { write, done } = useWriter(at, line);
  const [own, setOwn] = useState<string | null>(null);
  const [wrong, setWrong] = useState(false);
  const now = asRead(words(value ?? shows));
  // In the thing itself, not in a list, it can follow what the page says already.
  const mine = at.startsWith('things/') ? facts : {};
  const offers = [
    { says: fieldWords.fields.myPhone, to: mine.phone },
    { says: fieldWords.fields.myMail, to: mine.mail },
  ].flatMap(({ says, to }) => (to && to !== now && asLink(to) ? [{ says, to }] : []));
  return (
    <>
      <Line
        label={ask}
        value={own ?? now}
        inputMode="url"
        autoCapitalize="none"
        spellCheck={false}
        placeholder="https://"
        wrong={wrong ? fieldWords.fields.notALink : undefined}
        {...example(value, shows)}
        onFocus={(event) => {
          setOwn(now);
          overIt(event.currentTarget);
        }}
        onChange={(event) => {
          setOwn(event.target.value);
          setWrong(false);
        }}
        onBlur={(event) => {
          const link = asLink(event.target.value);
          if (link === null) {
            setWrong(true);
            return;
          }
          setOwn(null);
          if (event.target.value.trim() !== now) write(leadsTo(link, mine), 0);
          done();
        }}
      />
      {offers.length > 0 && (
        <div className={styles.offers}>
          {offers.map(({ says, to }) => (
            <Button
              key={says}
              onClick={() => {
                setWrong(false);
                write(leadsTo(asLink(to) ?? '', mine), 0);
                done();
              }}
            >
              {says}
            </Button>
          ))}
        </div>
      )}
    </>
  );
}

function DateEdit({ at, value, shows, ask, line }: EditProps) {
  const { write, done } = useWriter(at, line);
  return (
    <Line
      label={ask}
      type="date"
      value={words(value ?? shows)}
      {...example(value, shows)}
      onChange={(event) => write(event.target.value, 0)}
      onBlur={done}
    />
  );
}

function NumberEdit({
  at,
  value: kept,
  shows,
  field,
  ask,
  line,
}: EditProps & { field: Extract<Field, { kind: 'number' }> }) {
  const { write, done } = useWriter(at, line);
  const [own, setOwn] = useState<string | null>(null);
  const { min, max } = field;
  const value = kept ?? shows;
  if (field.label && min !== undefined && max !== undefined) {
    return (
      <Slider
        label={field.label}
        low={fieldWords.fields.less}
        high={fieldWords.fields.more}
        min={min}
        max={max}
        value={typeof value === 'number' ? value : (field.default ?? min)}
        onChange={(to) => write(to, 60)}
        onDone={done}
      />
    );
  }
  return (
    <Line
      label={ask}
      inputMode="decimal"
      value={own ?? words(value)}
      {...example(kept, shows)}
      onFocus={(event) => {
        setOwn(words(value));
        overIt(event.currentTarget);
      }}
      onChange={(event) => {
        setOwn(event.target.value);
        const to = Number(event.target.value.replace(',', '.'));
        if (event.target.value.trim() && Number.isFinite(to)) {
          write(Math.min(Math.max(to, min ?? to), max ?? to));
        }
      }}
      onBlur={() => {
        done();
        setOwn(null);
      }}
    />
  );
}

function ColourEdit({ at, value, ask, line }: EditProps) {
  const { page } = useDesk();
  const { write, done } = useWriter(at, line);
  const now = words(value).toLowerCase();
  return (
    <fieldset className={styles.colours}>
      <legend>{ask}</legend>
      <div>
        {page.look.colours.map((colour, at) => (
          <button
            // biome-ignore lint/suspicious/noArrayIndexKey: always the same five, in their order
            key={at}
            type="button"
            style={{ backgroundColor: colour }}
            aria-label={says.look.five[at]}
            aria-pressed={now === colour.toLowerCase()}
            onClick={() => {
              write(colour, 0);
              done();
            }}
          />
        ))}
        <label className={styles.other}>
          <input
            type="color"
            aria-label={says.look.other}
            value={/^#[0-9a-f]{6}$/.test(now) ? now : '#808080'}
            onChange={(event) => write(event.target.value, 80)}
            onBlur={done}
          />
          <span aria-hidden="true">{says.look.other}</span>
        </label>
      </div>
    </fieldset>
  );
}

function FileEdit({
  at,
  value,
  shows,
  field,
  ask,
  line,
}: EditProps & { field: Extract<Field, { kind: 'file' }> }) {
  const { files, bring, step } = useDesk();
  const itsOwn = useItsOwn();
  const chooser = useRef<HTMLInputElement>(null);
  const [wait, setWait] = useState(false);
  const now = words(value ?? shows);
  const file = files[now] ?? itsOwn(now);
  const sound = field.of === 'sound';
  return (
    <div className={styles.file}>
      <p>{ask}</p>
      <div>
        {/* biome-ignore lint/performance/noImgElement: it comes from the phone's own memory */}
        {file && !sound ? <img src={file.sizes?.[0]?.[1] ?? file.url} alt="" /> : null}
        <Button wait={wait} onClick={() => chooser.current?.click()}>
          {file
            ? fieldWords.fields.replace
            : sound
              ? fieldWords.fields.chooseSound
              : fieldWords.fields.choosePhoto}
        </Button>
        {file && !field.need && (
          <Button
            kind="quiet"
            // The element's own picture is taken off by saying that there is none.
            onClick={() =>
              step({
                ops: [shows === undefined ? { do: 'cut', at } : { do: 'set', at, to: '' }],
                says: line,
              })
            }
          >
            {says.off}
          </Button>
        )}
        <input
          ref={chooser}
          type="file"
          hidden
          accept={sound ? 'audio/*' : 'image/*'}
          onChange={async (event) => {
            const chosen = Array.from(event.target.files ?? []);
            event.target.value = '';
            if (chosen.length === 0) return;
            setWait(true);
            try {
              const [one] = await bring(chosen.slice(0, 1));
              if (one) step({ ops: [{ do: 'set', at, to: one.id }], says: line });
            } finally {
              setWait(false);
            }
          }}
        />
      </div>
    </div>
  );
}

function ChoiceEdit({
  at,
  value,
  shows,
  field,
  ask,
  line,
}: EditProps & { field: Extract<Field, { kind: 'choice' }> }) {
  const { step } = useDesk();
  const now = value ?? shows ?? field.default ?? field.options[0]?.name ?? '';
  return (
    <Pick
      label={ask}
      name={at}
      items={field.options.map((one) => ({ id: String(one.name), says: one.label }))}
      value={[String(now)]}
      onChange={([id]) => {
        // An element's own code compares with a number or a yes as well: it gets back what its record says, not its letters.
        const one = field.options.find((it) => String(it.name) === id);
        if (one) step({ ops: [{ do: 'set', at, to: one.name }], says: line }, { glide: true });
      }}
    />
  );
}

/** The question a field asks. A field without one of its own is asked for what it is, never by its name in the code. */
export const askOf = (field: Field, key = ''): string =>
  field.ask ??
  field.label ??
  (field.kind === 'group'
    ? (fieldWords.fields.groups as Readonly<Record<string, string>>)[key]
    : undefined) ??
  fieldWords.fields.asks[field.kind];

/** One field, asked in its record's own words. `at` is where it writes, `value` what stands there. */
export function FieldEdit(props: EditProps & { first?: boolean }) {
  const { field, at, value, shows, ask, line } = props;
  const { step } = useDesk();
  switch (field.kind) {
    case 'text':
    case 'long_text':
      return <TextEdit {...props} field={field} />;
    case 'link':
      return <LinkEdit {...props} />;
    case 'date':
      return <DateEdit {...props} />;
    case 'number':
      return <NumberEdit {...props} field={field} />;
    case 'colour':
      return <ColourEdit {...props} />;
    case 'choice':
      return <ChoiceEdit {...props} field={field} />;
    case 'file':
      return field.of === 'model' ? null : <FileEdit {...props} field={field} />;
    case 'boolean':
      return (
        <Switch
          label={ask}
          checked={(value ?? shows ?? field.default ?? false) === true}
          onChange={(event) =>
            step({ ops: [{ do: 'set', at, to: event.target.checked }], says: line })
          }
        />
      );
    case 'group':
      return (
        <fieldset className={styles.group}>
          <legend>{ask}</legend>
          <Group at={at} value={value} shows={shows} fields={field.fields} line={line} />
        </fieldset>
      );
    case 'list':
      return <Rows {...props} field={field} />;
    default:
      return null;
  }
}

/** The fields of a group, one under another. */
export function Group({
  at,
  value,
  shows,
  fields,
  line,
  but = [],
}: {
  at: string;
  value: Json | undefined;
  shows?: Json | undefined;
  fields: Fields;
  line: string;
  but?: readonly string[];
}) {
  return Object.entries(fields)
    .filter(([key]) => !but.includes(key))
    .map(([key, field]) => (
      <div key={key} data-at={`${at}/${key}`}>
        <FieldEdit
          at={`${at}/${key}`}
          value={look(value, [key])}
          shows={look(shows, [key])}
          field={field}
          ask={askOf(field, key)}
          line={line}
        />
      </div>
    ));
}

const HIDDEN = new Set([
  'own/ink:tall',
  'own/ink:lines',
  'own/picture:x',
  'own/picture:y',
  'own/picture:close',
]);

/** Everything somebody can say and choose about a thing, in the order its record has it. */
export function ThingFields({
  thing,
  side,
  fields,
  shows,
  open,
}: {
  thing: Thing;
  side: 'fill' | 'look';
  fields: Fields;
  /** What it shows where nobody has written anything yet. */
  shows?: { [key: string]: Json } | undefined;
  /** The field that was tapped. */
  open?: string | undefined;
}) {
  const { page } = useDesk();
  const wide = useWide();
  const line = `Changed ${called(thing)}`;
  return Object.entries(fields)
    .filter(([key]) => !HIDDEN.has(`${thing.is}:${key}`))
    .map(([key, field], place) => {
      const { at, value, from } = sourceOf(page, thing, `${side}/${key}`);
      const ask = askOf(field, key);
      const list = from?.startsWith('lists/');
      // A list of the person's own is changed as what it is, however this thing shows it.
      const shown: Field =
        list && field.kind === 'list'
          ? { ...field, max: 60, of: { kind: 'group', fields: itemFields } }
          : field;
      const others = from && field.kind !== 'link' ? alsoIn(page, from, thing.id) : [];
      return (
        <div key={at} className={styles.one} data-at={at}>
          <FieldEdit
            // Where a button leads is the button's own: another number there never changes the page's.
            at={field.kind === 'link' ? ['things', thing.id, side, key].join('/') : at}
            value={value}
            shows={from ? undefined : shows?.[key]}
            field={shown}
            ask={ask}
            line={line}
            // With a keyboard the first field is ready to type in; on a phone it would only cover the page.
            first={open ? open === `${side}/${key}` : wide && side === 'fill' && place === 0}
          />
          {thing.is === 'own/picture' && side === 'look' && key === 'shape' && (
            <Crop thing={thing} />
          )}
          {others.length > 0 && (
            <p className={styles.also}>
              {fieldWords.fields.also(others.map((one) => called(one)).filter(unique))}
            </p>
          )}
        </div>
      );
    });
}

const unique = <T,>(one: T, at: number, all: readonly T[]) => all.indexOf(one) === at;

/** A picture that lies in an element's own folder, by its name there. Nothing for anything else. */
export const ItsFolder = createContext<string | null>(null);
export function useItsOwn(): (name: string) => { url: string; sizes?: undefined } | undefined {
  const folder = useContext(ItsFolder);
  return (name) => (folder && isItsOwn(name) ? { url: `${folder}${name}` } : undefined);
}

export type { Op };
