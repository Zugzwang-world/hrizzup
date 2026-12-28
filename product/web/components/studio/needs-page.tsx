import { Button } from '@/components/ui/button.tsx';
import { Empty } from '@/components/ui/states.tsx';
import { says } from '@/content/words/studio.ts';

/** A page to try things on goes nowhere. How links are made can be tried all the same (`links`). */
export function NeedsPage({ links }: { links?: string }) {
  return (
    <>
      <Empty
        title={says.trial.needs}
        says={says.trial.needsSays}
        act={{ says: says.trial.make, href: '/studio/pages' }}
      />
      {links && (
        <Button kind="quiet" full href={links}>
          {says.trial.links}
        </Button>
      )}
    </>
  );
}
