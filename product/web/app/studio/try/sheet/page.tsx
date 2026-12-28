import type { Metadata } from 'next';
import { Sheet } from '@/components/sheet';
import { tryMet, tryPages } from '@/components/studio/try/pages.ts';
import { tryFiles } from '@/components/studio/try/pictures.ts';
import { sandboxOnly } from '@/lib/sandbox/gate.ts';

export const metadata: Metadata = { title: 'An invented page' };

/** An invented page as its visitors would see it: every one of a page's own things, every way a part can lie. For the checks. */
export default function TrySheet() {
  sandboxOnly();
  return <Sheet page={tryPages.bench} files={tryFiles} met={tryMet} base="/studio/try/sheet" />;
}
