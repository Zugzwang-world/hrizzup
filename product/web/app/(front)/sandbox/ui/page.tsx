import type { Metadata } from 'next';
import { PartsShown } from '@/components/sandbox/ui/parts-shown.tsx';
import { Screen, screenViewport } from '@/components/ui/screen.tsx';
import { sandboxOnly } from '@/lib/sandbox/gate.ts';

export const metadata: Metadata = { title: 'The parts of our screens' };
export const viewport = screenViewport;

/**
 * Every part of `components/ui`, with all its kinds and states, on one page: what the Screen check opens. It lies in the front's
 * folder and not in the sandbox's, whose layout has a look of its own.
 */
export default function UiPage() {
  sandboxOnly();
  return (
    <Screen>
      <PartsShown />
    </Screen>
  );
}
