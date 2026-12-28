import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { cache, type ReactElement } from 'react';
import { AskAgain } from '@/components/public/again.tsx';
import { NotOpen } from '@/components/public/not-open.tsx';
import { PublicSheet, sheetTitle } from '@/components/public/sheet.tsx';
import { links } from '@/content/words/links.ts';
import { studioEnabled } from '@/lib/env.ts';
import { pageByCode } from './public.ts';
import { studio } from './server.ts';

/**
 * The page behind a private link, `/link/<code>` and `/link/<code>/<word>` (docs/design/studio-links.md, rules 7 and 11). It is read
 * each time and kept nowhere: `connection()` makes Next.js answer `private, no-store`. A code that opens nothing is a page like any
 * other, always the same one, since a "not found" would be empty until the browser has built it.
 */
const read = cache(async (code: string, word: string | null) => {
  const set = studio();
  if (!set) throw new Error('The database is not set up here');
  return pageByCode(set, code, word);
});

/** Kept out of every search, and no page it leads to is told its address. */
const PRIVATE: Metadata = { robots: { index: false, follow: false }, referrer: 'no-referrer' };

export async function serveLink(code: string, word: string | null): Promise<ReactElement> {
  if (!studioEnabled()) notFound();
  await connection();
  const found = await read(code, word);
  if (found === 'closed') return <NotOpen says={links.closed} help={links.closedHelp} />;
  if (found === 'no-room') {
    return <NotOpen says={links.noRoom} help={links.noRoomHelp} to={`/link/${code}`} />;
  }
  return (
    <>
      <AskAgain />
      <PublicSheet {...found} />
    </>
  );
}

export async function linkMetadata(code: string, word: string | null): Promise<Metadata> {
  if (!studioEnabled()) return {};
  await connection();
  const found = await read(code, word);
  if (found === 'closed') return { ...PRIVATE, title: links.closed, description: null };
  if (found === 'no-room') return { ...PRIVATE, title: links.noRoom, description: null };
  return { ...PRIVATE, ...sheetTitle(found) };
}
