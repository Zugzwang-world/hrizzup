import type { Metadata } from 'next';
import { Guide } from '@/components/studio/ai/connect.tsx';
import { Screen, screenViewport } from '@/components/ui/screen.tsx';
import { Toasts } from '@/components/ui/toasts.tsx';
import { TopBar } from '@/components/ui/top-bar.tsx';
import { ai as says } from '@/content/words/studio-ai.ts';

export const metadata: Metadata = {
  title: says.connect.title,
  description: says.connect.says,
};
export const viewport = screenViewport;

export default function ConnectPage() {
  return (
    <Screen>
      <TopBar />
      <Guide />
      <Toasts />
    </Screen>
  );
}
