import { notFound } from 'next/navigation';
import { Screen, screenViewport } from '@/components/ui/screen.tsx';
import { TopBar } from '@/components/ui/top-bar.tsx';
import { market } from '@/content/words/market.ts';
import { currentEnvironment } from '@/lib/env.ts';

export const viewport = screenViewport;

export default function MarketLayout({ children }: { children: React.ReactNode }) {
  if (currentEnvironment() === 'production') notFound();
  return (
    <Screen>
      <TopBar
        links={[
          { href: '/market', says: market.title },
          { href: '/studio', says: market.mine },
        ]}
      />
      {children}
    </Screen>
  );
}
