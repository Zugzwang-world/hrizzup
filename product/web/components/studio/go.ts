import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useCallback } from 'react';
import { toast } from '@/components/ui/toast.ts';
import { says } from '@/content/words/studio.ts';

/** Without a connection: a screen this phone keeps a copy of (`copy-here.ts`) opens from it, for any other one stays and is told why. */
export async function goWithout(to: string): Promise<void> {
  const address = new URL(to, window.location.href).href;
  const copy = await globalThis.caches?.match(address, { ignoreVary: true }).catch(() => undefined);
  if (copy) window.location.assign(address);
  else toast({ says: says.staysHere });
}

/** To another screen of the studio. */
export function useGo(): (to: string) => void {
  const router = useRouter();
  return useCallback(
    (to) => {
      if (navigator.onLine) router.push(to as Route);
      else void goWithout(to);
    },
    [router],
  );
}
