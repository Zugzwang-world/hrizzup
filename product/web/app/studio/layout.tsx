import { brand } from '@hrizzup/core';
import type { Metadata } from 'next';
import { Net } from '@/components/studio/net.tsx';
import { Screen, screenViewport } from '@/components/ui/screen.tsx';
import { Toasts } from '@/components/ui/toasts.tsx';

export const metadata: Metadata = {
  title: { default: `Your page · ${brand.name}`, template: `%s · ${brand.name}` },
  robots: { index: false, follow: false },
};
export const viewport = { ...screenViewport, viewportFit: 'cover' as const };

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <Screen>
      <Net />
      {children}
      <Toasts />
    </Screen>
  );
}
