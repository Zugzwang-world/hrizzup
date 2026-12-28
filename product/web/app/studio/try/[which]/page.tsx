import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Studio } from '@/components/studio/index.tsx';
import { trialId } from '@/components/studio/try/ids.ts';
import { trials } from '@/components/studio/try/starts.ts';
import { says } from '@/content/words/studio.ts';
import { sandboxOnly } from '@/lib/sandbox/gate.ts';

export const metadata: Metadata = { title: says.trial.title };

/** The studio on one of the pages to try, which stays in the browser of whoever tries it. */
export default async function TrialPage({ params }: { params: Promise<{ which: string }> }) {
  sandboxOnly();
  const { which } = await params;
  const begins = Object.hasOwn(trials, which) ? trials[which] : undefined;
  if (!begins) notFound();
  return <Studio id={trialId(which)} start={begins} />;
}
