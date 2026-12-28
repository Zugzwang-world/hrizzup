'use client';

import { useEffect, useRef } from 'react';
import { IconButton } from '@/components/ui/button.tsx';
import { Icon } from '@/components/ui/icons.tsx';
import { Qr } from '@/components/ui/qr.tsx';
import { says } from '@/content/words/studio.ts';
import { linkWords } from '@/content/words/studio-links.ts';
import styles from './links.module.css';

/** The code over the whole screen, white, as large as it goes: what one holds up for somebody else's phone. The screen stays awake. */
export function Code({ url, name, onClose }: { url: string; name: string; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = box.current;
    if (node && !node.open) node.showModal();
    let lock: WakeLockSentinel | undefined;
    void navigator.wakeLock
      ?.request('screen')
      .then((one) => {
        lock = one;
      })
      .catch(() => {});
    return () => {
      void lock?.release().catch(() => {});
    };
  }, []);
  return (
    <dialog ref={box} className={styles.code} aria-label={linkWords.code} onClose={onClose}>
      <IconButton
        label={says.close}
        icon={<Icon name="close" />}
        onClick={() => box.current?.close()}
      />
      <Qr value={url} label={name ? linkWords.show(name) : linkWords.showMain} />
      <p>{name ? linkWords.show(name) : linkWords.showMain}</p>
      <p className={styles.address}>{url.replace(/^https?:\/\//, '')}</p>
    </dialog>
  );
}
