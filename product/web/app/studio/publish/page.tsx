import type { Metadata } from 'next';
import { Publish } from '@/components/studio/publish/publish.tsx';
import { goingWords } from '@/content/words/studio-going.ts';
import { calls } from '@/lib/studio/calls/index.ts';
import { type Asked, host, opened, ownAddress } from '../open.ts';
import { Whose } from '../whose.tsx';

export const metadata: Metadata = { title: goingWords.going.title };

export default async function PublishPage({ searchParams }: { searchParams: Asked }) {
  const { id, start, address, signedIn } = await opened(searchParams);
  const siteKey = process.env.TURNSTILE_SITE_KEY;
  // The switch for it stands there as soon as it does something.
  const learns = Object.hasOwn(calls, 'knows.set');
  const own = address ? null : await ownAddress(start.page.kind);
  return (
    <>
      <Whose />
      <Publish {...{ id, start, address, own, signedIn, siteKey, host: host(), learns }} />
    </>
  );
}
