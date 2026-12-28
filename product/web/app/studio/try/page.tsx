import type { Metadata } from 'next';
import { Choose } from '@/components/studio/try/choose.tsx';
import { starts } from '@/components/studio/try/starts.ts';
import { says } from '@/content/words/studio.ts';
import { sandboxOnly } from '@/lib/sandbox/gate.ts';

export const metadata: Metadata = { title: says.trial.title };

/** Pages to try the studio on without a page of one's own. Never on production. */
export default function TryPage() {
  sandboxOnly();
  return <Choose pages={Object.entries(starts).map(([which, start]) => ({ which, start }))} />;
}
