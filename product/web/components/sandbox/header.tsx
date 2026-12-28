import { brand } from '@hrizzup/core';
import Link from 'next/link';
import { SignOut } from '@/components/sign-out.tsx';
import { EnvironmentNote } from '@/components/site-shell.tsx';
import { whoAmI } from '@/lib/api/server.ts';
import { consoleAdmin } from '@/lib/console.ts';
import { SandboxNav } from './nav.tsx';

/**
 * The sandbox's header: our name, the sandbox's pages, and on the right the console for admins, and sign
 * in or out. Signing in goes through the sign-in test page, which returns here.
 */
export async function SandboxHeader() {
  const signedIn = (await whoAmI()) !== null;
  const admin = signedIn && (await consoleAdmin()) !== null;
  return (
    <>
      <EnvironmentNote />
      <header className="border-b border-line">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-8 gap-y-1 px-4 py-2 sm:px-6">
          <Link
            href="/"
            prefetch={false}
            className="font-display text-3xl leading-none tracking-tight no-underline"
          >
            {brand.name}
          </Link>
          <SandboxNav />
          <div className="ml-auto flex flex-wrap items-center gap-x-5 text-sm">
            {signedIn ? (
              <>
                {admin && (
                  <Link href="/console" className="inline-flex min-h-11 items-center underline">
                    Console
                  </Link>
                )}
                <SignOut>
                  <button type="submit" className="min-h-11 underline">
                    Sign out
                  </button>
                </SignOut>
              </>
            ) : (
              <Link
                href="/sign-in-test?next=/sandbox/keys"
                className="inline-flex min-h-11 items-center rounded-md border border-line px-4 font-medium no-underline hover:bg-note"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
