'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { Offline } from '@/components/ui/offline.tsx';
import { says } from '@/content/words/studio.ts';
import { goWithout } from './go.ts';

/**
 * Every screen of the studio without a connection: the line at the top that says what is safe, and links that stay here instead of
 * leading to the browser's own error page.
 */
export function Net() {
  const at = usePathname();
  useEffect(() => {
    const stays = (event: MouseEvent) => {
      if (navigator.onLine || event.defaultPrevented || !(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>('a[href]');
      if (!link || link.target === '_blank' || link.origin !== window.location.origin) return;
      // What stands on the page being built never leads anywhere.
      if (link.hasAttribute('download') || link.closest('[data-stage]')) return;
      event.preventDefault();
      event.stopPropagation();
      void goWithout(link.href);
    };
    window.addEventListener('click', stays, { capture: true });
    return () => window.removeEventListener('click', stays, { capture: true });
  }, []);
  const builds = at === '/studio' || at.startsWith('/studio/try');
  return <Offline says={builds ? says.offline : says.goesOn} />;
}
