'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { Button, IconButton } from './button.tsx';
import { Icon } from './icons.tsx';
import { closeToast, toastStore } from './toast.ts';
import styles from './ui.module.css';

const STAYS = 6000;

/** The drawer or question on top, if one stops everything behind it: only what lies inside it can be seen and touched. */
const onTop = () => [...document.querySelectorAll('dialog:modal')].at(-1) ?? null;

/** Shows what `toast(…)` says. Six seconds, and as long as a finger, a mouse or the keyboard is on it. */
export function Toasts() {
  const one = useSyncExternalStore(toastStore.listen, toastStore.now, toastStore.server);
  const [held, setHeld] = useState(false);
  const [home, setHome] = useState<Element | null>(null);

  useEffect(() => {
    if (!one || held || one.kind === 'wrong') return;
    const later = setTimeout(() => closeToast(one.n), STAYS);
    return () => clearTimeout(later);
  }, [one, held]);

  // While it shows, it moves along when a drawer opens or closes.
  useEffect(() => {
    if (!one) return;
    const follow = () => setHome(onTop());
    follow();
    const watch = new MutationObserver(follow);
    watch.observe(document.body, { subtree: true, childList: true, attributeFilter: ['open'] });
    return () => watch.disconnect();
  }, [one]);

  const close = () => {
    // The button that had the focus goes away with it and never says that it lost it.
    setHeld(false);
    if (one) closeToast(one.n);
  };

  const shown = (
    // biome-ignore lint/a11y/noStaticElementInteractions: it only waits while somebody is on it; its buttons do the acting.
    <div
      className={styles.toasts}
      data-over={home ? '' : undefined}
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
                close();
                one.act?.do();
              }}
            >
              {one.act.says}
            </Button>
          )}
          {one.kind === 'wrong' && (
            <IconButton label="Close" icon={<Icon name="close" />} onClick={close} />
          )}
        </div>
      )}
    </div>
  );
  return one && home?.isConnected ? createPortal(shown, home) : shown;
}
