'use client';

import { useCallback, useRef } from 'react';
import { loadTurnstile, widgetSize } from '@/lib/turnstile-widget.ts';

const LONGEST = 45_000;

/**
 * The bot check of a small form. It loads when somebody begins to write, so a page opens without it, and each answer works once:
 * after `spent()` the next `answer()` asks anew.
 */
export function useCheck(siteKey: string | undefined, action: string) {
  const box = useRef<HTMLDivElement>(null);
  const check = useRef<Promise<string> | null>(null);
  /** Used or gone stale: its box is empty again for the next one. */
  const spent = useCallback(() => {
    check.current = null;
    box.current?.replaceChildren();
  }, []);
  const answer = useCallback((): Promise<string> => {
    check.current ??= new Promise<string>((ready, fail) => {
      const no = (why: Error) => {
        clearTimeout(late);
        spent();
        fail(why);
      };
      // A network that swallows the check is told to the person, not waited for.
      const late = setTimeout(() => no(new Error('The bot check took too long')), LONGEST);
      loadTurnstile().then((turnstile) => {
        const node = box.current;
        if (!node || !siteKey) return no(new Error('Nowhere to check'));
        turnstile.render(node, {
          sitekey: siteKey,
          action,
          size: widgetSize(node.clientWidth),
          callback: (proof) => {
            clearTimeout(late);
            ready(proof);
          },
          'expired-callback': spent,
          'error-callback': () => no(new Error('The bot check failed')),
        });
      }, no);
    });
    return check.current;
  }, [siteKey, action, spent]);
  const begin = useCallback(() => void answer().catch(() => {}), [answer]);
  return { box, answer, begin, spent };
}
