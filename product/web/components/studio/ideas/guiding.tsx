'use client';

import { type RefObject, useLayoutEffect } from 'react';
import type { Desk } from '../desk.ts';
import { OnPage } from './on-page.tsx';
import { type Guide, type Standing, useGuide } from './use-guide.ts';

/** The guide, and the idea that stands on the page. It comes some time after the studio itself: no idea shows in the first minute. */
export function Guiding({
  live,
  busy,
  opened,
  stage,
  standing,
  stands,
  guiding,
}: {
  live: RefObject<Desk>;
  busy: () => boolean;
  /** When the studio was opened. */
  opened: number;
  stage: RefObject<HTMLDivElement | null>;
  /** What the page is drawn with right now. */
  standing: Standing | null;
  stands: (standing: Standing | null) => void;
  /** How the rest of the studio reaches the guide. */
  guiding: RefObject<Guide | null>;
}) {
  const guide = useGuide(live, busy, opened);
  useLayoutEffect(() => {
    guiding.current = guide;
    stands(guide.standing);
  }, [guide, stands, guiding]);
  // It is measured on the page, so the page has to be drawn with it first.
  return standing && standing === guide.standing ? (
    <OnPage key={standing.idea.id} stage={stage} standing={standing} guide={guide} />
  ) : null;
}
