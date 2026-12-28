'use client';

import { newId, type Op } from '@hrizzup/page';
import { useState } from 'react';
import { Button } from '@/components/ui/button.tsx';
import { Field } from '@/components/ui/field.tsx';
import { says } from '@/content/words/studio.ts';
import { useDesk } from './desk.ts';
import styles from './rooms.module.css';

/** At most this many further pages. */
export const MOST_ROOMS = 8;

/** A name as the last part of an address: small letters, digits and hyphens. */
export const asWord = (name: string): string =>
  name
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
    .replace(/-+$/, '');

/** A further page, or the one that is open now: its name and the word in its address. */
export function RoomForm({ id }: { id?: string }) {
  const { page, step, setRoom, setOpen } = useDesk();
  const now = page.rooms.find((room) => room.id === id);
  const [name, setName] = useState(now?.name ?? '');
  const [word, setWord] = useState<string | null>(now?.word ?? null);
  const shown = word ?? asWord(name);
  const taken = page.rooms.some((room) => room.word === shown && room.id !== id);
  const right = name.trim().length > 0 && /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(shown) && !taken;

  const keep = () => {
    if (!right) return;
    const title = name.trim();
    if (now) {
      const ops: Op[] = [];
      if (title !== now.name) ops.push({ do: 'set', at: `rooms/${now.id}/name`, to: title });
      if (shown !== now.word) ops.push({ do: 'set', at: `rooms/${now.id}/word`, to: shown });
      step({ ops, says: `Changed the page “${title}”`.slice(0, 80) });
      setOpen(null);
      return;
    }
    const room = { id: newId('room'), word: shown, name: title };
    step({
      ops: [{ do: 'add', in: 'rooms', one: room }],
      says: `Added the page “${title}”`.slice(0, 80),
    });
    setOpen(null);
    setRoom(room.id);
  };

  return (
    <form
      className={styles.form}
      onSubmit={(event) => {
        event.preventDefault();
        keep();
      }}
    >
      <Field
        label={says.rooms.name}
        value={name}
        maxLength={40}
        data-first=""
        onChange={(event) => setName(event.target.value)}
      />
      <Field
        label={says.rooms.word}
        help={says.rooms.wordHelp}
        wrong={taken ? says.rooms.taken : undefined}
        before="/"
        value={shown}
        maxLength={40}
        autoCapitalize="none"
        spellCheck={false}
        onChange={(event) => setWord(event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
      />
      <Button kind="main" type="submit" disabled={!right}>
        {now ? says.rooms.keep : says.rooms.add}
      </Button>
      {now && (
        <Button
          kind="stop"
          onClick={() => {
            const bands = page.bands.filter((band) => band.room === now.id);
            const inside = new Set(bands.map((band) => band.id));
            setRoom('');
            setOpen(null);
            step(
              {
                ops: [
                  ...page.things
                    .filter((thing) => inside.has(thing.band))
                    .map((thing): Op => ({ do: 'drop', in: 'things', id: thing.id })),
                  ...bands.map((band): Op => ({ do: 'drop', in: 'bands', id: band.id })),
                  { do: 'drop', in: 'rooms', id: now.id },
                ],
                says: `Took off the page “${now.name}”`.slice(0, 80),
              },
              { undo: says.rooms.offed(now.name) },
            );
          }}
        >
          {says.rooms.off}
        </Button>
      )}
    </form>
  );
}
