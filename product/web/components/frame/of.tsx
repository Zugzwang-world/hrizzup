'use client';

import type { Files, Page, Thing } from '@hrizzup/page';
import { load } from '@hrizzup/shelf/load';
import { createContext, type ReactNode, use, useContext, useMemo } from 'react';
import { Frame, type FrameHandle, type FrameProps } from './frame.tsx';

type Calls = Pick<
  FrameProps,
  | 'onAsk'
  | 'onAt'
  | 'onChange'
  | 'onDoc'
  | 'onFail'
  | 'onGive'
  | 'onGo'
  | 'onOpen'
  | 'onPlayer'
  | 'onRead'
  | 'onReady'
  | 'onSaveDoc'
  | 'onSound'
>;

/**
 * What the place around a page does for the elements on it: the message box, the full view, the studio's changes. The sheet knows
 * nothing of it; whoever shows a page lays this round it.
 */
export type Around = {
  /** Whose page it is: `hrizzup.com/<handle>`. */
  handle?: string;
  touch?: boolean;
  /** What one thing's element may ask for. The same function for the same thing, or nothing is saved by it. */
  calls?: (thing: string) => Calls;
  /** The documents of one core element. */
  docs?: (thing: string) => FrameProps['docs'];
  /** The hold on a running element, by its thing's id: `spot`, `first`. */
  hold?: (thing: string, frame: FrameHandle | null) => void;
  /** Where elements are served; only a test bench says so. */
  base?: string;
};

const AroundThem = createContext<Around>({});

export function Frames({ children, ...around }: Around & { children: ReactNode }) {
  const { handle, touch, calls, docs, hold, base } = around;
  // biome-ignore lint/correctness/useExhaustiveDependencies: `around` is a new object each time, what is in it isn't
  const same = useMemo(() => around, [handle, touch, calls, docs, hold, base]);
  return <AroundThem value={same}>{children}</AroundThem>;
}

export type FrameOfProps = {
  thing: Thing;
  page: Page;
  files: Files;
  mode: 'show' | 'edit' | 'still';
  awake: boolean;
  still?: string | undefined;
  first?: boolean;
  fills?: boolean;
};

/**
 * The element a thing on a page is. Its record comes by itself, one small file for each kind of element, on the server as in the
 * browser: a page never carries the shelf. Stands inside a `Suspense`.
 */
export function FrameOf({ thing, still, ...given }: FrameOfProps) {
  const around = useContext(AroundThem);
  const record = use(load(thing.is, thing.ver));
  if (!record) return null;
  const docs = around.docs?.(thing.id);
  return (
    <Frame
      {...given}
      {...around.calls?.(thing.id)}
      thing={thing}
      record={record}
      still={still ?? null}
      {...(docs ? { docs } : {})}
      {...(around.handle ? { handle: around.handle } : {})}
      {...(around.touch === undefined ? {} : { touch: around.touch })}
      {...(around.base ? { base: around.base } : {})}
      {...(around.hold ? { ref: (one) => around.hold?.(thing.id, one) } : {})}
    />
  );
}
