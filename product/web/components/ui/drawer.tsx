'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { IconButton } from './button.tsx';
import { Icon } from './icons.tsx';
import styles from './ui.module.css';

/**
 * A drawer: from below on a phone, from the side on a laptop. It is the browser's own `<dialog>`, so focus stays inside, goes back
 * to where it came from, and Escape closes it. A tap outside and a pull downwards close it too.
 *
 * `beside` leaves the page behind it alive: nothing is dimmed, and the page can still be touched and scrolled. The studio uses it
 * for a thing's words, so the thing stays in sight while it changes.
 */
export function Drawer({
  open,
  onClose,
  title,
  tall = 'fit',
  beside = false,
  from = 'right',
  foot,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  /** How much of a phone's screen it takes: what it needs, half, or nearly all. */
  tall?: 'fit' | 'half' | 'full';
  beside?: boolean;
  /** The side it comes from on a laptop. */
  from?: 'left' | 'right';
  /** What always stays in reach at its lower edge: one or two buttons. */
  foot?: React.ReactNode;
  children: React.ReactNode;
}) {
  const box = useRef<HTMLDialogElement>(null);
  const heading = useId();
  const [kept, setKept] = useState(open);
  const pull = useRef<{ y: number; at: number } | null>(null);
  const pressedOutside = useRef(false);

  // Its insides stay as they were until it has slid away.
  const inside = useRef({ title, children });
  if (open) inside.current = { title, children };
  useEffect(() => {
    if (open) {
      setKept(true);
      return;
    }
    const later = setTimeout(() => setKept(false), 260);
    return () => clearTimeout(later);
  }, [open]);

  useEffect(() => {
    const dialog = box.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      const before = document.activeElement;
      if (beside) dialog.show();
      else dialog.showModal();
      // The drawer itself takes the focus, so a screen reader reads its title and no field opens the keyboard by surprise.
      // A field that should be ready to type in carries `data-first`.
      (dialog.querySelector<HTMLElement>('[data-first]') ?? dialog).focus();
      return () => {
        // The browser gives the focus back itself when a drawer that stopped everything closes. One that lay beside the page gives
        // it back only if it still had it: somebody may be writing on the page by now.
        const had = dialog.contains(document.activeElement);
        if (beside && had && before instanceof HTMLElement && before.isConnected) before.focus();
      };
    }
    if (!open && dialog.open) dialog.close();
    return undefined;
  }, [open, beside]);

  // A drawer that is taken away while it is open is closed first, or the focus would fall to the top of the page.
  useLayoutEffect(() => {
    const dialog = box.current;
    return () => dialog?.close();
  }, []);

  // A phone's keyboard lies over what is fixed to the lower edge: the drawer steps up by as much as it covers.
  useEffect(() => {
    const seen = window.visualViewport;
    const dialog = box.current;
    if (!open || !seen || !dialog) return;
    const stepUp = () => {
      // Somebody who has zoomed in to read sees less of the window too, but nothing covers it.
      const zoomed = seen.scale > 1.01;
      const covered = zoomed ? 0 : Math.max(0, window.innerHeight - seen.height - seen.offsetTop);
      dialog.style.setProperty('--keys', `${Math.round(covered)}px`);
    };
    stepUp();
    seen.addEventListener('resize', stepUp);
    seen.addEventListener('scroll', stepUp);
    return () => {
      seen.removeEventListener('resize', stepUp);
      seen.removeEventListener('scroll', stepUp);
    };
  }, [open]);

  const letGo = (event: React.PointerEvent) => {
    const held = pull.current;
    const dialog = box.current;
    pull.current = null;
    if (!held || !dialog) return;
    const down = event.clientY - held.y;
    const speed = down / Math.max(1, event.timeStamp - held.at);
    dialog.style.removeProperty('translate');
    dialog.style.removeProperty('transition');
    if (down > 110 || (down > 24 && speed > 0.5)) onClose();
  };

  return (
    <dialog
      ref={box}
      tabIndex={-1}
      aria-labelledby={heading}
      className={[
        styles.drawer,
        styles[`tall-${tall}`],
        beside && styles.beside,
        from === 'left' && styles.fromLeft,
      ]
        .filter(Boolean)
        .join(' ')}
      onCancel={(event) => {
        // Backing out of the phone's photo picker, or of a question on top of this drawer, is a "cancel" too.
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        onClose();
      }}
      onKeyDown={(event) => {
        const mine = (event.target as Element).closest('dialog') === event.currentTarget;
        if (beside && mine && event.key === 'Escape') {
          event.stopPropagation();
          onClose();
        }
      }}
      // A tap outside closes it, but not a press that began inside: marking words in a field often ends outside.
      onPointerDown={(event) => {
        pressedOutside.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (!beside && pressedOutside.current && event.target === event.currentTarget) onClose();
      }}
    >
      {(open || kept) && (
        <div className={styles.drawerIn}>
          <header
            className={styles.drawerTop}
            onPointerDown={(event) => {
              if (event.pointerType === 'mouse' || window.matchMedia('(min-width: 900px)').matches)
                return;
              if ((event.target as Element).closest('button')) return;
              pull.current = { y: event.clientY, at: event.timeStamp };
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={(event) => {
              if (!pull.current || !box.current) return;
              const down = Math.max(0, event.clientY - pull.current.y);
              box.current.style.transition = 'none';
              box.current.style.translate = `0 ${down}px`;
            }}
            onPointerUp={letGo}
            onPointerCancel={letGo}
          >
            <h2 id={heading}>{inside.current.title}</h2>
            <IconButton label="Close" icon={<Icon name="close" />} onClick={onClose} />
          </header>
          <div className={styles.drawerBody}>{inside.current.children}</div>
          {foot && <footer className={styles.drawerFoot}>{foot}</footer>}
        </div>
      )}
    </dialog>
  );
}
