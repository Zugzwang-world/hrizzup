'use client';

import { Component, type ReactNode, Suspense } from 'react';
import { useOnline } from '@/components/ui/offline.tsx';
import { toast } from '@/components/ui/toast.ts';
import { says } from '@/content/words/studio.ts';
import styles from './studio.module.css';

/**
 * A part of the studio that comes a moment after the rest. The page stands meanwhile, and goes on standing when a part can't come:
 * then one line says so. `asked`: somebody is waiting for it. Every change is kept in the browser already, so loading the studio again is safe.
 */
export class Quietly extends Component<
  { children: ReactNode; asked?: boolean },
  { failed: boolean }
> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override componentDidCatch() {
    toast({
      says: `${says.cantOpen} ${says.safe}`,
      kind: 'wrong',
      act: { says: says.again, do: () => window.location.reload() },
    });
  }

  override render() {
    if (this.state.failed) return null;
    const { children, asked } = this.props;
    return <Suspense fallback={asked ? <Asked /> : null}>{children}</Suspense>;
  }
}

/** Somebody tapped for it and there is no connection to fetch it with: a tap is never left without an answer. */
function Asked() {
  return useOnline() ? null : (
    <p className={styles.asked} role="status">
      {says.waitsForNet}
    </p>
  );
}
