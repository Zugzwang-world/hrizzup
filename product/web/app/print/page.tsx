import { shown } from '@hrizzup/page';
import { shelf } from '@hrizzup/shelf/all';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { found } from '@/components/print/find.ts';
import styles from '@/components/print/sheets.module.css';
import { Try } from '@/components/print/try.tsx';
import { Screen, screenViewport } from '@/components/ui/screen.tsx';
import { TopBar } from '@/components/ui/top-bar.tsx';
import { print } from '@/content/words/print.ts';
import { examples } from '@/examples/index.ts';

export const viewport = screenViewport;
export const metadata: Metadata = { title: print.title, robots: { index: false } };

/** What can be printed of an example page (`?of=`). In the studio the same screen stands in a drawer, with somebody's own page. */
export default async function Prints({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { of } = await searchParams;
  const one = found(of ?? examples[0]?.word);
  if (!one) notFound();
  return (
    <Screen>
      <TopBar />
      <main className={styles.try}>
        <h1>{print.title}</h1>
        <p>{print.example(one.page.name)}</p>
        <Try
          word={one.word}
          page={shown(one.page, { show: [], hide: [], news: 'show' }, shelf)}
          files={one.files}
        />
      </main>
    </Screen>
  );
}
