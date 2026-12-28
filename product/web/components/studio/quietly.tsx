'use client';

import { Component, type ReactNode, Suspense } from 'react';
import { toast } from '@/components/ui/toast.ts';
import { says } from '@/content/words/studio.ts';

/**
 * A part of the studio that comes a moment after the rest. The page stands meanwhile, and goes on standing when a part can't come:
 * then one line says so. Every change is kept in the browser already, so loading the studio again is safe.
 */
export class Quietly extends Component<{ children: ReactNode }, { failed: boolean }> {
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
    return this.state.failed ? null : <Suspense>{this.props.children}</Suspense>;
  }
}
