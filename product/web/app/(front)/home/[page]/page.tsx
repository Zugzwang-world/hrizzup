import { ExamplePage, exampleTitle } from '@/components/wall/example.tsx';
import { examples } from '@/examples/index.ts';

type Props = { params: Promise<{ page: string }> };

/** Each is made once, when the site is built, and there are no others. */
export const dynamicParams = false;
export const generateStaticParams = () => examples.map(({ word }) => ({ page: word }));
export const generateMetadata = async ({ params }: Props) => exampleTitle((await params).page);

export default async function Example({ params }: Props) {
  return <ExamplePage word={(await params).page} />;
}
