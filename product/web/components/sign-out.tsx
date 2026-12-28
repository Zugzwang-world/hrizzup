'use client';

import type { FormEvent, ReactNode } from 'react';

/** Signing out, here only. The studio's screens that this browser keeps for a time without a connection go with it. */
export function SignOut({ className, children }: { className?: string; children: ReactNode }) {
  const forget = async (event: FormEvent<HTMLFormElement>) => {
    if (!('caches' in window)) return;
    event.preventDefault();
    const form = event.currentTarget;
    try {
      const kept = (await caches.keys()).filter((name) => name.startsWith('studio-copies-'));
      await Promise.all(kept.map((name) => caches.delete(name)));
    } finally {
      form.submit();
    }
  };
  return (
    <form action="/auth/sign-out" method="post" className={className} onSubmit={forget}>
      {children}
    </form>
  );
}
