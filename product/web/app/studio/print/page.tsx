import type { Metadata } from 'next';
import { Print } from '@/components/studio/print/print.tsx';
import { paperWords } from '@/content/words/studio-print.ts';
import { siteOrigin } from '@/lib/env.ts';
import { type Asked, opened, toPrint } from '../open.ts';
import { Whose } from '../whose.tsx';

export const metadata: Metadata = { title: paperWords.title };

export default async function PrintPage({ searchParams }: { searchParams: Asked }) {
  const [page, { link }] = [await opened(searchParams), await searchParams];
  return (
    <>
      <Whose />
      <Print id={page.id} origin={siteOrigin()} {...(await toPrint(page, link))} />
    </>
  );
}
