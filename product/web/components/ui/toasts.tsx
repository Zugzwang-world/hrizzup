'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { Button, IconButton } from './button.tsx';
import { Icon } from './icons.tsx';
import { closeToast, toastStore } from './toast.ts';
import styles from './ui.module.css';

const STAYS = 6000;

/** Shows what `toast(…)` says. Six seconds, and as long as a finger, a mouse or the keyboard is on it. */
export function Toasts() {
  const one = useSyncExternalStore(toastStore.listen, toastStore.now, toastStore.server);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (!one || held || one.kind === 'wrong') return;
    const later = setTimeout(() => closeToast(one.n), STAYS);
    return () => clearTimeout(later);
  }, [one, held]);

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: it only waits while somebody is on it; its buttons do the acting.
    <div
      className={styles.toasts}
      role={one?.kind === 'wrong' ? 'alert' : 'status'}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      {one && (
        <div key={one.n} className={styles.toast} data-kind={one.kind}>
          <p>{one.says}</p>
          {one.act && (
            <Button
              kind="quiet"
              onClick={() => {
                one.act?.do();
                closeToast(one.n);
              }}
            >
              {one.act.says}
            </Button>
          )}
          {one.kind === 'wrong' && (
            <IconButton
              label="Close"
              icon={<Icon name="close" />}
              onClick={() => closeToast(one.n)}
            />
          )}
        </div>
      )}
    </div>
  );
}
