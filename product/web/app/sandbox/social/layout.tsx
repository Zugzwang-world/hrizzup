import { sandboxOnly } from '@/lib/sandbox/gate.ts';

/**
 * The agents' part of the sandbox (/sandbox/social): the claim link and an owner's own agent. The
 * sandbox's own gate already covers it (staging, previews and this Mac only); it is asked again here,
 * so a page of social's can't be reached where the sandbox isn't.
 */
export default function SocialLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  sandboxOnly();
  return children;
}
