import { brand } from '@hrizzup/core';
import { allRecords } from '@hrizzup/elements';
import type { Metadata } from 'next';
import Link from 'next/link';
import { sandboxOnly } from '@/lib/sandbox/gate.ts';

// The sandbox's layout sets its own title, which leaves out the site's template, so the name goes in here.
export const metadata: Metadata = { title: `Elements · ${brand.name}` };

/**
 * The library's elements (docs/design/elements.md, section 14): every element version in the repository, each
 * drawn alone on a page of its own. A plain page of the sandbox with no look of its own; the elements are the
 * kit's design. Like the rest of the sandbox, it exists everywhere except production.
 */
export default function SandboxElements() {
  sandboxOnly();
  return (
    <>
      <h1 className="text-3xl font-semibold">Elements</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Every element version in the library, each drawn alone on a page of its own, with its own
        content and with the longest content it allows. They are here to be checked, not to be
        shared.
      </p>
      <ul className="mt-6 space-y-2">
        {allRecords.map((record) => (
          <li
            key={`${record.key}@${record.version}`}
            className="flex flex-wrap items-baseline gap-x-3"
          >
            <Link
              href={`/sandbox/elements/${record.key}/${record.version}`}
              className="inline-flex min-h-11 items-center font-medium"
            >
              {record.name}
            </Link>
            <span className="wrap-anywhere text-sm text-muted">
              {record.key} · version {record.version}
              {record.behaviour ? ' · has a script' : ' · no script'}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
