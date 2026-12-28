import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Guide } from '@/components/studio/ai/connect.tsx';
import { Screen, screenViewport } from '@/components/ui/screen.tsx';
import { Toasts } from '@/components/ui/toasts.tsx';
import { TopBar } from '@/components/ui/top-bar.tsx';
import { ai as says } from '@/content/words/studio-ai.ts';
import { studioEnabled } from '@/lib/env.ts';

export const metadata: Metadata = {
  title: says.connect.title,
  description: says.connect.says,
  robots: { index: false, follow: false },
};
export const viewport = screenViewport;

export const dynamic = 'force-dynamic';

export default function ConnectPage() {
  if (!studioEnabled()) notFound();
  return (
    <Screen>
      <TopBar />
      <Guide />
      <Toasts />
    </Screen>
  );
}
