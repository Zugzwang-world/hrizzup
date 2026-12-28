'use client';

import { useCallback, useEffect, useState } from 'react';
import { ask } from '../calls.ts';

export type Invite = { code: string | null; lost: boolean; again: () => void };

/**
 * The code that lets an AI find this page. It is asked for as soon as its screen opens, so every wish is a real link that a phone can
 * open by itself, and a new one comes shortly before it ends.
 */
export function useInvite(id: string): Invite {
  const [invite, setInvite] = useState<{ code: string; until: number } | null>(null);
  const [lost, setLost] = useState(false);
  const again = useCallback(async () => {
    setLost(false);
    const answer = await ask('ai.invite', { id });
    if (answer.ok) setInvite({ code: answer.code, until: Date.parse(answer.until) });
    else setLost(true);
  }, [id]);

  useEffect(() => void again(), [again]);
  useEffect(() => {
    if (!invite) return;
    const old = () => {
      if (Date.now() > invite.until - 60_000) void again();
    };
    const later = setInterval(old, 20_000);
    // A phone stops the clock of a page that isn't seen.
    document.addEventListener('visibilitychange', old);
    return () => {
      clearInterval(later);
      document.removeEventListener('visibilitychange', old);
    };
  }, [invite, again]);
  return { code: invite?.code ?? null, lost, again };
}
