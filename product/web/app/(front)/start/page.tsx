import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { allWays } from '@/components/start/all.ts';
import { Start } from '@/components/start/start.tsx';
import { currentEnvironment } from '@/lib/env.ts';

const [plain] = allWays;

export const metadata: Metadata = { title: plain?.title };

/** Coming in the plain way: a handful of questions, then three pages to choose from. */
export default function StartPage() {
  if (!plain || currentEnvironment() === 'production') notFound();
  return <Start way={plain} home="/home" />;
}
