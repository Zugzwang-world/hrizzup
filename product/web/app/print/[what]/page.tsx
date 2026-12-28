import { shown } from '@hrizzup/page';
import { shelf } from '@hrizzup/shelf/all';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { found } from '@/components/print/find.ts';
import { Ready } from '@/components/print/fits.tsx';
import type { Printed } from '@/components/print/paper.tsx';
import styles from '@/components/print/sheets.module.css';
import { isSort, Sheets } from '@/components/print/sheets.tsx';
import { print } from '@/content/words/print.ts';

type Props = {
  params: Promise<{ what: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const metadata: Metadata = { title: 'To print', robots: { index: false } };

/**
 * The sheets the photographer photographs: `/print/flyer`, `/print/cards`, `/print/card`, `/print/share` and `/print/square`. A stand-in
 * for the page it prints: `?of=` names an example, until `print.make` hands over a page as its link shows it.
 */
export default async function Print({ params, searchParams }: Props) {
  const [{ what }, asked] = await Promise.all([params, searchParams]);
  const one = found(asked.of);
  if (!one || !isSort(what)) notFound();
  const link: Printed = {
    url: `https://hrizzup.com/${one.word}`,
    says: `hrizzup.com/${one.word}`,
  };
  return (
    <main>
      <h1 className={styles.says}>{print.sheet(one.page.name)}</h1>
      <Sheets
        what={what}
        n={Math.max(0, Math.min(99, Number.parseInt(String(asked.n ?? 0), 10) || 0))}
        spare={asked.spare === '1'}
        meet={asked.meet === '1' ? { url: `${link.url}/met` } : undefined}
        page={shown(one.page, { show: [], hide: [], news: 'show' }, shelf)}
        files={one.files}
        link={link}
        shelf={shelf}
      />
      <Ready />
    </main>
  );
}
