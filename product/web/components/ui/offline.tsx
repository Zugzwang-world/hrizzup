'use client';

import { useSyncExternalStore } from 'react';
import styles from './ui.module.css';

const listen = (changed: () => void) => {
  window.addEventListener('online', changed);
  window.addEventListener('offline', changed);
  return () => {
    window.removeEventListener('online', changed);
    window.removeEventListener('offline', changed);
  };
};

/** Whether there is a connection, as far as the browser knows. */
export const useOnline = () =>
  useSyncExternalStore(
    listen,
    () => navigator.onLine,
    () => true,
  );

/** A thin line at the top while there is no connection. `says` is what is safe on this screen. */
export function Offline({ says }: { says: string }) {
  const on = useOnline();
  return (
    <div role="status" className={styles.net}>
      {!on && (
        <p className={styles.offline}>
          <strong>No connection.</strong> {says}
        </p>
      )}
    </div>
  );
}
