import { Empty, Failed } from '@/components/ui/states.tsx';
import { says } from '@/content/words/studio.ts';

/** A screen that got no answer: the connection is gone, or this part of the builder isn't there yet. */
export function Lost({ why, again }: { why: string; again: () => void }) {
  return why === 'not-here' ? (
    <Empty title={says.later} says={says.laterSays} />
  ) : (
    <Failed happened={says.lost} act={{ says: says.again, do: again }} />
  );
}
