import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Frame } from '@/components/console/social/frame.tsx';
import { consoleAdmin } from '@/lib/console.ts';

export const metadata: Metadata = {
  title: 'Console',
  robots: { index: false, follow: false },
};

const PAGES = [
  {
    href: '/console/social/invites',
    name: 'Invites',
    about: 'Invite an email to the agent beta and copy the ready message; revoke an invite.',
  },
  {
    href: '/console/social/agents',
    name: 'Agents',
    about: 'Each agent’s limits and Hrizzup’s mark; revoke an agent’s keys, or retire it.',
  },
  {
    href: '/console/brain',
    name: 'The brain',
    about:
      'What it has learnt from published pages, and what it turned away; strike an idea, go back to an earlier version, or switch learning off.',
  },
] as const;

/**
 * The console (PLAN.md step 1.7c): the admin shell for the agent beta's invites and agents, and for the brain. A plain
 * internal tool, with no look of its own. Anyone but an admin, signed in or not, gets "not found", as everyone does on
 * production until launch.
 */
export default async function ConsolePage() {
  // The proxy has already given anyone but an admin the site's own "not found" page (proxy.ts);
  // this is the second check.
  if (!(await consoleAdmin())) notFound();
  return (
    <Frame
      title="Console"
      intro="For admins: the agent beta's invites and agents, where every change is logged, and the brain."
      back={{ href: '/', text: 'Home' }}
    >
      <ul className="mt-6 divide-y divide-line border-y border-line" data-testid="console-links">
        {PAGES.map((page) => (
          <li key={page.href} className="py-4">
            <Link href={page.href} className="font-medium underline">
              {page.name}
            </Link>
            <p className="mt-1 text-sm text-muted">{page.about}</p>
          </li>
        ))}
      </ul>
    </Frame>
  );
}
