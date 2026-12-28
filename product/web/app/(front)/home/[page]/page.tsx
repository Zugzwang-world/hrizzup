import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPages } from '@/components/market/market.ts';
import { Sheet } from '@/components/sheet';
import '@/components/sheet/write.css';
import { front } from '@/content/words/front.ts';
import { examples, metBy } from '@/examples/index.ts';
import { currentEnvironment } from '@/lib/env.ts';

type Props = { params: Promise<{ page: string }> };

/** Each is made once, when the site is built, and there are no others. */
export const dynamicParams = false;
export const generateStaticParams = () => examples.map(({ word }) => ({ page: word }));

const find = async ({ params }: Props) => {
  const { page } = await params;
  return examples.find(({ word }) => word === page);
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const one = await find(props);
  return { title: one ? `${one.page.name} (example)` : 'Not found', robots: { index: false } };
}

/** An example page, whole. It stands here only until the examples are published pages with addresses of their own. */
export default async function ExamplePage(props: Props) {
  const one = await find(props);
  if (!one || currentEnvironment() === 'production') notFound();
  const onShelf = (await getPages()).some(({ id }) => id === one.word);
  return (
    <Sheet
      page={one.page}
      files={one.files}
      met={metBy(one)}
      base={`/home/${one.word}`}
      foot={
        <footer className="hz-foot">
          <p>{front.nobody}</p>
          <p>
            <Link href="/start" prefetch={false}>
              {front.make}
            </Link>
            {onShelf && (
              <Link href={`/market/page/${one.word}`} prefetch={false}>
                {front.look}
              </Link>
            )}
          </p>
        </footer>
      }
    />
  );
}
