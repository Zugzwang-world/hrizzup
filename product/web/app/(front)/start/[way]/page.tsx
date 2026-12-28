import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { allWays } from '@/components/start/all.ts';
import { Start } from '@/components/start/start.tsx';
import { currentEnvironment } from '@/lib/env.ts';

type Props = { params: Promise<{ way: string }> };

const find = async ({ params }: Props) => {
  const { way } = await params;
  return allWays.slice(1).find(({ id }) => id === way);
};

export const dynamicParams = false;
export const generateStaticParams = () => allWays.slice(1).map(({ id }) => ({ way: id }));

export async function generateMetadata(props: Props): Promise<Metadata> {
  return { title: (await find(props))?.title };
}

/** Any other way of coming in: for somebody else, a survey, a profiler. */
export default async function StartAnotherWay(props: Props) {
  const way = await find(props);
  if (!way || currentEnvironment() === 'production') notFound();
  return <Start key={way.id} way={way} home="/home" />;
}
