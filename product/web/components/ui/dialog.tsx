'use client';

import { type ReactNode, type SyntheticEvent, useEffect, useRef } from 'react';

export type DialogProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  children?: ReactNode;
};
export type DrawerProps = DialogProps;

/** The browser's own dialog: it keeps the focus inside, closes on Escape and gives the focus back. */
function Box({ open, title, onClose, children, sort }: DialogProps & { sort: string }) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open && !box.current?.open) box.current?.showModal();
    if (!open && box.current?.open) box.current.close();
  }, [open]);
  const cancel = (event: SyntheticEvent) => {
    event.preventDefault();
    onClose();
  };
  return (
    <dialog ref={box} data-sort={sort} aria-label={title} onCancel={cancel}>
      <h2>{title}</h2>
      {children}
      <button type="button" onClick={onClose}>
        Close
      </button>
    </dialog>
  );
}

/** Comes in from below on a phone and from the side on a laptop. */
export function Drawer(props: DrawerProps) {
  return <Box {...props} sort="drawer" />;
}

/** Only for throwing something away or handing it over. */
export function Dialog(props: DialogProps) {
  return <Box {...props} sort="dialog" />;
}
