import { Screen, screenViewport } from '@/components/ui/screen.tsx';

export const viewport = screenViewport;

export default function StartLayout({ children }: { children: React.ReactNode }) {
  return <Screen>{children}</Screen>;
}
