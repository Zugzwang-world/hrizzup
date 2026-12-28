import { ExamplePage, exampleTitle } from '@/components/wall/example.tsx';
import { examples } from '@/examples/index.ts';

type Props = { params: Promise<{ page: string; link: string }> };

/** An example through one of its private links. Each is made once, when the site is built. */
export const dynamicParams = false;
export const generateStaticParams = () =>
  examples.flatMap(({ word, links }) => links.map((link) => ({ page: word, link: link.word })));
export const generateMetadata = async ({ params }: Props) => exampleTitle((await params).page);

export default async function ExampleThroughLink({ params }: Props) {
  const { page, link } = await params;
  return <ExamplePage word={page} link={link} />;
}
