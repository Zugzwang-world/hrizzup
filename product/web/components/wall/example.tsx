import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPages } from '@/components/market/market.ts';
import { Sheet } from '@/components/sheet';
import '@/components/sheet/write.css';
import { front } from '@/content/words/front.ts';
import { examples, metBy } from '@/examples/index.ts';
import { currentEnvironment } from '@/lib/env.ts';
import { LinksBar } from './links.tsx';

const find = (word: string) => examples.find((one) => one.word === word);

export function exampleTitle(word: string): Metadata {
  const one = find(word);
  return { title: one ? `${one.page.name} (example)` : 'Not found', robots: { index: false } };
}

/** An example page, whole, or as one of its links shows it. It stands here until the examples are published pages of their own. */
export async function ExamplePage({ word, link = '' }: { word: string; link?: string }) {
  const one = find(word);
  const through = link ? one?.links.find((some) => some.word === link)?.page : one?.page;
  if (!one || !through || currentEnvironment() === 'production') notFound();
  const { files, links } = one;
  const href = `/home/${word}`;
  const onShelf = (await getPages()).some(({ id }) => id === word);
  return (
    <>
      {links.length > 0 && <LinksBar href={href} name={one.page.name} links={links} open={link} />}
      <Sheet
        page={through}
        files={files}
        met={metBy(one)}
        base={href}
        foot={
          <footer className="hz-foot">
            <p>{front.nobody}</p>
            <p>
              <Link href="/start" prefetch={false}>
                {front.make}
              </Link>
              {onShelf && (
                <Link href={`/market/page/${word}`} prefetch={false}>
                  {front.look}
                </Link>
              )}
            </p>
          </footer>
        }
      />
    </>
  );
}
