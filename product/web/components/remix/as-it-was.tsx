import type { Page } from '@hrizzup/page';
import { Button } from '@/components/ui/button.tsx';
import { words } from '@/content/words/remix.ts';
import type { useOneOf } from './one-of.ts';

/** The way back from whichever one is on the page. It goes once it is pressed, so the picture that was on gets the keyboard. */
export function AsItWas({
  base,
  kept,
  put,
}: Pick<ReturnType<typeof useOneOf>, 'base' | 'kept' | 'put'> & { base: Page }) {
  if (!kept) return null;
  return (
    <Button
      kind="quiet"
      onClick={({ currentTarget }) => {
        currentTarget
          .closest('[data-one-of]')
          ?.querySelector<HTMLElement>('button[aria-pressed="true"]')
          ?.focus({ preventScroll: true });
        put(null, base, words.back.did);
      }}
    >
      {words.back.says}
    </Button>
  );
}
