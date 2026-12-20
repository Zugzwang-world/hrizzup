import { brand } from '@hrizzup/core';
import {
  allRecords,
  defaultSettings,
  type ElementRecord,
  findRecord,
  longestSettings,
} from '@hrizzup/elements';
import {
  ElementStyles,
  PlacedElement,
  type Prepared,
  prepareElements,
} from '@hrizzup/elements/render';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { sandboxOnly } from '@/lib/sandbox/gate.ts';

/**
 * One element version, alone (docs/design/elements.md, section 14): its own content, the longest content its
 * record allows, and the facts about it. A plain page of the sandbox with no look of its own; the element is
 * the kit's design. Made from the registry when the site is built, one page a version; anything else is "not
 * found". Like the rest of the sandbox, it exists everywhere except production.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return allRecords.map((record) => {
    const [category, slug] = record.key.split('/') as [string, string];
    return { category, slug, version: String(record.version) };
  });
}

type Props = { params: Promise<{ category: string; slug: string; version: string }> };

/** The record for a page's address, or `undefined`: a version is written as plain digits, nothing else. */
async function recordOf(params: Props['params']): Promise<ElementRecord | undefined> {
  const { category, slug, version } = await params;
  return /^[1-9][0-9]{0,3}$/.test(version)
    ? findRecord(`${category}/${slug}`, Number(version))
    : undefined;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const record = await recordOf(params);
  // The sandbox's layout sets its own title, which leaves out the site's template, so the name goes in here.
  return { title: `${record ? `${record.name}: element` : 'Elements'} · ${brand.name}` };
}

const KIND_WORDS = {
  for_visitors: 'for visitors',
  with_visitors: 'with visitors',
  for_you: 'for you',
} as const;

function Drawn({ element }: { element: Prepared | undefined }) {
  if (element?.ok) return <PlacedElement element={element} />;
  return (
    <p className="text-muted">
      This copy could not be drawn:{' '}
      {element ? [...new Set(element.problems.map((problem) => problem.code))].join(', ') : 'none'}.
    </p>
  );
}

export default async function SandboxElement({ params }: Props) {
  sandboxOnly();
  const record = await recordOf(params);
  if (!record) notFound();
  const { styles, elements } = prepareElements([
    {
      key: record.key,
      version: record.version,
      settings: defaultSettings(record),
      instance: 'default',
    },
    {
      key: record.key,
      version: record.version,
      settings: longestSettings(record),
      instance: 'longest',
    },
  ]);
  const built = record.sources.filter((source) => source.kind === 'source');
  const seen = record.sources.filter((source) => source.kind === 'seen_on');

  return (
    <>
      <ElementStyles styles={styles} />
      <p>
        <Link href="/sandbox/elements" className="inline-flex min-h-11 items-center">
          All elements
        </Link>
      </p>
      <h1 className="text-3xl font-semibold">{record.name}</h1>
      <p className="mt-2 max-w-2xl text-muted">{record.summary}</p>

      <section className="mt-8" aria-labelledby="own">
        <h2 id="own" className="text-xl font-semibold">
          With its own content
        </h2>
        <div className="mt-3">
          <Drawn element={elements[0]} />
        </div>
      </section>

      <section className="mt-8" aria-labelledby="longest">
        <h2 id="longest" className="text-xl font-semibold">
          With the longest content allowed
        </h2>
        <div className="mt-3">
          <Drawn element={elements[1]} />
        </div>
      </section>

      <section className="mt-8" aria-labelledby="facts">
        <h2 id="facts" className="text-xl font-semibold">
          Facts
        </h2>
        <dl className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-[max-content_1fr]">
          <dt className="text-muted">Key and version</dt>
          <dd className="wrap-anywhere">
            <code className="font-mono">
              {record.key}@{record.version}
            </code>
          </dd>
          <dt className="text-muted">Kinds</dt>
          <dd>
            {record.kinds.map((kind) => KIND_WORDS[kind]).join(', ')} (first:{' '}
            {KIND_WORDS[record.defaultKind]})
          </dd>
          <dt className="text-muted">Script</dt>
          <dd>{record.behaviour ? 'has a script' : 'no script'}</dd>
          <dt className="text-muted">The kit’s path</dt>
          <dd className="wrap-anywhere">
            <code className="font-mono">{record.kit.path}</code>
          </dd>
          <dt className="text-muted">The kit’s commit</dt>
          <dd className="wrap-anywhere">
            <code className="font-mono" data-testid="kit-commit">
              {record.kit.commit}
            </code>
          </dd>
        </dl>

        {built.length > 0 ? <SourceList title="Built from" sources={built} /> : null}
        {seen.length > 0 ? <SourceList title="Seen on" sources={seen} /> : null}
      </section>
    </>
  );
}

function SourceList({ title, sources }: { title: string; sources: ElementRecord['sources'] }) {
  return (
    <>
      <h3 className="mt-6 text-lg font-semibold">{title}</h3>
      <ul className="mt-2 space-y-2">
        {sources.map((source) => (
          <li key={`${source.url} ${source.note}`} className="wrap-anywhere">
            <a
              href={source.url}
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center"
            >
              {source.site}
            </a>
            <span className="text-muted"> — {source.note}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
