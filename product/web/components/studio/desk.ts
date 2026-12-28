'use client';

import type { Idea } from '@hrizzup/brain';
import type { FileFacts, Files, Landing, Op, Page } from '@hrizzup/page';
import { createContext, useContext } from 'react';
import type { Standing } from './open.ts';

/** What the studio's parts share: the page, what is chosen on it, which drawer is open, and how to change anything. */
export type Chosen = { sort: 'thing' | 'band'; id: string } | null;

export type Open =
  | { what: 'add'; at?: Landing }
  | { what: 'change'; field?: string; item?: string }
  | { what: 'room'; id?: string }
  | { what: 'who'; things: readonly string[] }
  | { what: 'draw'; at?: Landing | undefined; id?: string }
  | { what: 'more' | 'look' | 'ideas' | 'ai' | 'share' | 'all' | 'steps' }
  | null;

export type Desk = {
  draft: Standing;
  page: Page;
  room: string;
  setRoom: (id: string) => void;
  files: Files;
  chosen: Chosen;
  choose: (chosen: Chosen) => void;
  open: Open;
  setOpen: (open: Open) => void;
  /** One step. With `glide`, everything that stands somewhere else afterwards slides there. */
  step: (
    act: { ops: Op[]; says: string },
    how?: { of?: string; now?: boolean; glide?: boolean; undo?: string; idea?: boolean },
  ) => void;
  /** Lets one of our ideas stand on the page, faintly, until somebody says yes or no. */
  tryOn: (idea: Idea) => Promise<boolean>;
  /** Photos and sounds: on the page at once, on their way behind it. Gives their ids. */
  bring: (files: readonly File[]) => Promise<FileFacts[]>;
  sheet: () => HTMLElement | null;
  /** Elements answer to touch, as they do for a visitor, until the next tap beside them. */
  trying: boolean;
  setTrying: (on: boolean) => void;
};

export const DeskContext = createContext<Desk | null>(null);

export function useDesk(): Desk {
  const desk = useContext(DeskContext);
  if (!desk) throw new Error('A part of the studio stands outside of it');
  return desk;
}
