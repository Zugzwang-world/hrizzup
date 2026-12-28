import type { ReactNode } from 'react';
import { Button } from './button.tsx';

type Act = { says: string; run: () => void };

/** One line at the bottom, with at most one thing to do about it. Shows while `says` holds something. */
export type ToastProps = { says: string | null; act?: Act };
export function Toast({ says, act }: ToastProps) {
  return (
    <div role="status">
      {says}
      {says !== null && act ? <Button onClick={act.run}>{act.says}</Button> : null}
    </div>
  );
}

export type TipProps = { says: string; children?: ReactNode };
export function Tip({ says, children }: TipProps) {
  return <span title={says}>{children}</span>;
}

export type TagProps = { children?: ReactNode; isNew?: boolean };
export function Tag({ children, isNew }: TagProps) {
  return <span data-new={isNew || undefined}>{children}</span>;
}

/** Nothing here yet: what could stand here, and the one way to begin. */
export type EmptyProps = { says: string; act?: Act; children?: ReactNode };
export function Empty({ says, act, children }: EmptyProps) {
  return (
    <div>
      {children}
      <p>{says}</p>
      {act ? (
        <Button kind="main" onClick={act.run}>
          {act.says}
        </Button>
      ) : null}
    </div>
  );
}

/** Something is coming. `children` is its shape, so nothing jumps when it is there. */
export type WaitProps = { says?: string; children?: ReactNode };
export function Wait({ says = 'Fetching your things', children }: WaitProps) {
  return (
    <div aria-busy="true">
      {children}
      <p role="status">{says}</p>
    </div>
  );
}

/** What happened, what is safe, what to do now. */
export type FailedProps = { what: string; safe?: string; again?: () => void };
export function Failed({ what, safe, again }: FailedProps) {
  return (
    <div role="alert">
      <p>{what}</p>
      {safe ? <p>{safe}</p> : null}
      {again ? <Button onClick={again}>Try again</Button> : null}
    </div>
  );
}
