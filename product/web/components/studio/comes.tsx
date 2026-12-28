'use client';

import { Component, type ReactNode, Suspense } from 'react';
import { useOnline } from '@/components/ui/offline.tsx';
import { Failed, Wait } from '@/components/ui/states.tsx';
import { says } from '@/content/words/studio.ts';

/**
 * What a drawer holds comes when it is opened. While it is on its way it says so, and if it can't come it says that: every change is
 * kept in the browser already, so loading the studio again is safe, and it also fetches a newer build when this one has gone.
 */
export class Comes extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override render() {
    if (this.state.failed) {
      return (
        <Failed
          happened={says.cantOpen}
          safe={says.safe}
          act={{ says: says.again, do: () => window.location.reload() }}
        />
      );
    }
    return <Suspense fallback={<OnItsWay />}>{this.props.children}</Suspense>;
  }
}

function OnItsWay() {
  return useOnline() ? <Wait says={says.wait} /> : <p role="status">{says.waitsForNet}</p>;
}
