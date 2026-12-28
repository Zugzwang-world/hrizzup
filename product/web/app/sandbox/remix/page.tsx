import { brand } from '@hrizzup/core';
import type { Metadata } from 'next';
import { Bench } from '@/components/remix/bench.tsx';
import { sandboxOnly } from '@/lib/sandbox/gate.ts';

export const metadata: Metadata = { title: `Looks · ${brand.name}` };

/**
 * What a page can be made to look like, on one page: titles in every way, grounds, typefaces, handwriting, the dials. For
 * looking and for the checks; people meet these in the studio.
 */
export default function SandboxRemix() {
  sandboxOnly();
  return <Bench />;
}
