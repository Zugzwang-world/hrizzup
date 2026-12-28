'use client';

import { type Json, newId, type Op } from '@hrizzup/page';
import { useEffect, useRef, useState } from 'react';
import { Button, IconButton } from '@/components/ui/button.tsx';
import { Icon } from '@/components/ui/icons.tsx';
import { says } from '@/content/words/studio.ts';
import { fieldWords } from '@/content/words/studio-fields.ts';
import { useDesk } from './desk.ts';
import styles from './fields.module.css';
import { askOf, Group, overIt, useItsOwn, useWriter } from './fields.tsx';
import { isLineOf } from './first-words.ts';
import type { Field, Fields } from './records.ts';
import { readRows } from './rows.ts';

type Row = { id: string; [key: string]: Json };

const rowsOf = (value: Json | undefined): Row[] =>
  Array.isArray(value)
    ? value.filter(
        (one): one is Row =>
          typeof one === 'object' &&
          one !== null &&
          !Array.isArray(one) &&
          typeof one.id === 'string',
      )
    : [];

/**
 * A list to write as one writes on paper: Enter makes the next line, an empty line goes with Backspace, ten pasted lines are ten rows.
 * What stands in a row at once is its name and, where there is one, its price; the rest opens under it. Every row keeps its id for
 * ever, since a link can hide a single one.
 */
export function Rows({
  at,
  value: kept,
  shows,
  field,
  ask,
  line,
}: {
  at: string;
  value: Json | undefined;
  /** The lines an element shows as an example. The first change makes them the page's own (`grounded`). */
  shows?: Json | undefined;
  field: Extract<Field, { kind: 'list' }>;
  ask: string;
  line: string;
}) {
  const { step, bring } = useDesk();
  const value = kept ?? shows;
  const isExample = kept === undefined && shows !== undefined;
  const rows = rowsOf(value);
  const [open, setOpen] = useState<string | null>(null);
  const [focus, setFocus] = useState<string | null>(null);
  const [wait, setWait] = useState(false);
  const box = useRef<HTMLUListElement>(null);
  const chooser = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!focus) return;
    box.current?.querySelector<HTMLElement>(`[data-row="${focus}"] input`)?.focus();
    setFocus(null);
  }, [focus]);

  // Lists of bare words or numbers have no ids to keep and no rows to open: they are written in one go.
  if (field.of.kind !== 'group')
    return <Bare at={at} value={value} ask={ask} line={line} isExample={isExample} />;
  const fields: Fields = field.of.fields;
  const names = Object.keys(fields);
  const main =
    names.find(
      (name) => ['name', 'says', 'title', 'words', 'text'].includes(name) && isText(fields[name]),
    ) ?? names.find((name) => isText(fields[name]));
  const costs = fields.price?.kind === 'text';
  // Every list of ours has prices. An element's list has them in its rows only where one is written: trains have none, and it stands
  // among the rest of the line for whoever wants it.
  const price =
    costs && (!shows || [...rows, ...rowsOf(shows)].some((row) => row.price)) ? 'price' : undefined;
  const picture = names.find((name) => {
    const one = fields[name];
    return one?.kind === 'file' && one.of === 'picture' && one.need;
  });
  const full = rows.length >= field.max;

  const add = (after: string | null | undefined, ones: Row[]) => {
    let last = after;
    const ops: Op[] = ones.slice(0, field.max - rows.length).map((one) => {
      const op: Op =
        last === undefined ? { do: 'add', in: at, one } : { do: 'add', in: at, one, after: last };
      last = one.id;
      return op;
    });
    step({ ops, says: ones.length > 1 ? `Added ${ones.length} lines` : line }, {});
  };
  const fresh = (): Row => ({ id: newId('item'), ...(main ? { [main]: '' } : {}) });

  return (
    <fieldset className={styles.rows}>
      <legend>{ask}</legend>
      <ul ref={box}>
        {rows.map((row, place) => (
          <OneRow
            key={row.id}
            row={row}
            isExample={isLineOf(shows, row)}
            at={`${at}/${row.id}`}
            fields={fields}
            main={main}
            price={price}
            picture={picture}
            line={line}
            open={open === row.id}
            onOpen={() => setOpen(open === row.id ? null : row.id)}
            onNext={() => {
              if (full) return;
              const one = fresh();
              add(row.id, [one]);
              setFocus(one.id);
            }}
            onOff={(back) => {
              step({ ops: [{ do: 'drop', in: at, id: row.id }], says: line }, { undo: says.offed });
              if (back) setFocus(rows[place - 1]?.id ?? null);
            }}
            onPaste={(text) => {
              const read = readRows(text) as unknown as Row[];
              if (read.length < 2 || !main) return false;
              const made = read.map(({ id, name, price: cost }) => ({
                id,
                [main]: name as Json,
                ...(costs && cost ? { price: cost } : {}),
              }));
              const empty = !String(row[main] ?? '').trim();
              add(row.id, made);
              if (empty) step({ ops: [{ do: 'drop', in: at, id: row.id }], says: line });
              return true;
            }}
            onMove={(by) => {
              const rest = rows.filter((one) => one.id !== row.id);
              const to = place + by;
              if (to < 0 || to > rest.length) return;
              step({
                ops: [{ do: 'move', in: at, id: row.id, after: rest[to - 1]?.id ?? null }],
                says: line,
              });
            }}
            isFirst={place === 0}
            isLast={place === rows.length - 1}
          />
        ))}
      </ul>
      {!full &&
        (picture ? (
          <>
            <Button
              wait={wait}
              icon={<Icon name="photo" />}
              onClick={() => chooser.current?.click()}
            >
              {rows.length > 0 ? fieldWords.fields.morePhotos : fieldWords.fields.choosePhotos}
            </Button>
            <input
              ref={chooser}
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={async (event) => {
                const chosen = Array.from(event.target.files ?? []);
                event.target.value = '';
                if (chosen.length === 0) return;
                setWait(true);
                try {
                  const brought = await bring(chosen);
                  add(
                    undefined,
                    brought.map((one) => ({ id: newId('item'), [picture]: one.id })),
                  );
                } finally {
                  setWait(false);
                }
              }}
            />
          </>
        ) : (
          <Button
            icon={<Icon name="add" />}
            onClick={() => {
              const one = fresh();
              add(undefined, [one]);
              setFocus(one.id);
            }}
          >
            {fieldWords.fields.nextRow}
          </Button>
        ))}
      {full && <p className={styles.also}>{fieldWords.fields.full(field.max)}</p>}
    </fieldset>
  );
}

const isText = (field: Field | undefined) => field?.kind === 'text' || field?.kind === 'long_text';

function OneRow({
  row,
  isExample,
  at,
  fields,
  main,
  price,
  picture,
  line,
  open,
  isFirst,
  isLast,
  onOpen,
  onNext,
  onOff,
  onPaste,
  onMove,
}: {
  row: Row;
  /** Nobody has changed it yet: it stands there as the element brought it. */
  isExample: boolean;
  at: string;
  fields: Fields;
  main: string | undefined;
  price: string | undefined;
  picture: string | undefined;
  line: string;
  open: boolean;
  isFirst: boolean;
  isLast: boolean;
  onOpen: () => void;
  onNext: () => void;
  onOff: (back: boolean) => void;
  onPaste: (text: string) => boolean;
  onMove: (by: number) => void;
}) {
  const { files } = useDesk();
  const itsOwn = useItsOwn();
  const named = picture ? String(row[picture] ?? '') : '';
  const shown = files[named] ?? itsOwn(named);
  const but = [main, price].filter((name) => name !== undefined);
  const more = Object.keys(fields).some((name) => !but.includes(name));
  const text = main ? String(row[main] ?? '') : '';
  return (
    <li data-row={row.id} data-open={open || undefined} data-off={row.off === true || undefined}>
      <div className={styles.row}>
        {/* biome-ignore lint/performance/noImgElement: it may still come from the phone's own memory */}
        {shown ? <img src={shown.sizes?.[0]?.[1] ?? shown.url} alt="" /> : null}
        {main && (
          <Cell
            at={`${at}/${main}`}
            value={text}
            isExample={isExample}
            label={askOf(fields[main] as Field)}
            most={(fields[main] as { max?: number }).max ?? 200}
            line={line}
            onNext={onNext}
            onEmpty={() => onOff(true)}
            onPaste={onPaste}
          />
        )}
        {price && (
          <Cell
            at={`${at}/${price}`}
            value={String(row[price] ?? '')}
            isExample={isExample}
            label={askOf(fields[price] as Field)}
            hint={fieldWords.fields.price}
            most={24}
            narrow
            line={line}
            onNext={onNext}
          />
        )}
        {more && (
          <IconButton
            label={open ? fieldWords.fields.lessAbout(text) : fieldWords.fields.moreAbout(text)}
            icon={<Icon name={open ? 'up' : 'down'} size={20} />}
            aria-expanded={open}
            onClick={onOpen}
          />
        )}
      </div>
      {open && (
        <div className={styles.inside}>
          <Group
            at={at}
            value={isExample ? undefined : row}
            shows={isExample ? row : undefined}
            fields={fields}
            line={line}
            but={but}
          />
          <div className={styles.rowActs}>
            <IconButton
              label={says.band.up}
              icon={<Icon name="up" size={20} />}
              disabled={isFirst}
              onClick={() => onMove(-1)}
            />
            <IconButton
              label={says.band.down}
              icon={<Icon name="down" size={20} />}
              disabled={isLast}
              onClick={() => onMove(1)}
            />
            <Button kind="quiet" onClick={() => onOff(false)}>
              {says.off}
            </Button>
          </div>
        </div>
      )}
    </li>
  );
}

function Cell({
  at,
  value,
  isExample,
  label,
  hint,
  most,
  narrow = false,
  line,
  onNext,
  onEmpty,
  onPaste,
}: {
  at: string;
  value: string;
  isExample: boolean;
  label: string;
  hint?: string;
  most: number;
  narrow?: boolean;
  line: string;
  onNext: () => void;
  onEmpty?: () => void;
  onPaste?: (text: string) => boolean;
}) {
  const { write, done } = useWriter(at, line);
  const [own, setOwn] = useState<string | null>(null);
  const shown = own ?? value;
  return (
    <input
      className={narrow ? styles.narrow : undefined}
      aria-label={label}
      placeholder={hint ?? label}
      autoComplete="off"
      enterKeyHint="next"
      maxLength={most}
      value={shown}
      data-example={isExample || undefined}
      onFocus={(event) => {
        setOwn(value);
        overIt(event.currentTarget);
      }}
      onChange={(event) => {
        setOwn(event.target.value);
        write(event.target.value);
      }}
      onBlur={() => {
        done();
        setOwn(null);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
          event.preventDefault();
          done();
          onNext();
        } else if (event.key === 'Backspace' && shown === '' && onEmpty) {
          event.preventDefault();
          onEmpty();
        }
      }}
      onPaste={(event) => {
        const text = event.clipboardData.getData('text/plain');
        if (onPaste && /\n/.test(text.trim())) {
          done();
          if (onPaste(text)) event.preventDefault();
        }
      }}
    />
  );
}

/** A list of bare words: one to a line. */
function Bare({
  at,
  value,
  isExample,
  ask,
  line,
}: {
  at: string;
  value: Json | undefined;
  isExample: boolean;
  ask: string;
  line: string;
}) {
  const { step } = useDesk();
  const now = Array.isArray(value) ? value.map((one) => String(one ?? '')).join('\n') : '';
  const [own, setOwn] = useState<string | null>(null);
  return (
    <label className={styles.bare}>
      <span>{ask}</span>
      <textarea
        rows={4}
        value={own ?? now}
        data-example={isExample || undefined}
        onFocus={() => setOwn(now)}
        onChange={(event) => setOwn(event.target.value)}
        onBlur={() => {
          const to = (own ?? '')
            .split('\n')
            .map((one) => one.trim())
            .filter(Boolean);
          setOwn(null);
          if (to.join('\n') !== now) step({ ops: [{ do: 'set', at, to }], says: line });
        }}
      />
      <small>{fieldWords.fields.oneALine}</small>
    </label>
  );
}
