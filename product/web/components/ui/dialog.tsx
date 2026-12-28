'use client';

import { useEffect, useId, useLayoutEffect, useRef } from 'react';
import { Button } from './button.tsx';
import styles from './ui.module.css';

/**
 * A question that stops everything. Only for throwing away and for handing over: whatever can be taken back is done at once and
 * says so in a `Toast` with "Undo" instead.
 */
export function Dialog({
  open,
  onClose,
  title,
  act,
  children,
  keep = 'Keep it',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  /** What happens, as the button says it: "Throw it away". */
  act: { says: string; do: () => void; kind?: 'main' | 'stop'; wait?: boolean };
  children?: React.ReactNode;
  /** The word for leaving things as they are. */
  keep?: string;
}) {
  const box = useRef<HTMLDialogElement>(null);
  const name = useId();

  useEffect(() => {
    const dialog = box.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // One that is taken away while it is open is closed first, so the focus goes back to where it came from.
  useLayoutEffect(() => {
    const dialog = box.current;
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={box}
      aria-labelledby={name}
      className={styles.dialog}
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        onClose();
      }}
    >
      <h2 id={name}>{title}</h2>
      {children && <div className={styles.dialogSays}>{children}</div>}
      <div className={styles.dialogActs}>
        <Button kind="plain" onClick={onClose}>
          {keep}
        </Button>
        <Button kind={act.kind ?? 'stop'} onClick={act.do} wait={act.wait ?? false}>
          {act.says}
        </Button>
      </div>
    </dialog>
  );
}
