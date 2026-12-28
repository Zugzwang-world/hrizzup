'use client';

import type { FileFacts, Page } from '@hrizzup/page';
import { ToPrint, type Wanted } from './to-print.tsx';

/** The screen for an example: its sheets open as they are, and the browser prints them. */
export function Try({
  word,
  page,
  files,
}: {
  word: string;
  page: Page;
  files: Readonly<Record<string, FileFacts>>;
}) {
  const address = `hrizzup.com/${word}`;
  const open = ({ what, n, spare, meet }: Wanted) => {
    const asks = new URLSearchParams({
      of: word,
      n: String(n),
      ...(spare ? { spare: '1' } : {}),
      ...(meet ? { meet: '1' } : {}),
    });
    window.open(`/print/${what}?${asks}`, '_blank', 'noopener');
  };
  return (
    <ToPrint
      page={page}
      files={files}
      link={{ url: `https://${address}`, says: address }}
      meet={{ url: `https://${address}/met` }}
      onMake={open}
    />
  );
}
