'use client';

import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { people } from '@/content/words/people.ts';
import { aboutOf } from './about.ts';
import './write.css';

const WriteForm = lazy(() =>
  import('./write-form.tsx').then((one) => ({ default: one.WriteForm })),
);
const words = people.write;

/**
 * "Write to Mali", in the page's own look: at the end of every page, and at the lower edge once somebody has read on for a screen.
 * What it opens comes with the tap, so a page that is only read stays light.
 */
export function Write({
  to,
  name,
  siteKey,
}: {
  to: string;
  name: string;
  siteKey?: string | undefined;
}) {
  const foot = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  const [about, setAbout] = useState<string | null | undefined>();

  // Near the end the one at the end is enough.
  useEffect(() => {
    const node = foot.current;
    if (!node) return;
    let end = false;
    const look = () => setNear(!end && window.scrollY > window.innerHeight * 0.9);
    const watch = new IntersectionObserver(([one]) => {
      end = Boolean(one?.isIntersecting);
      look();
    });
    watch.observe(node);
    window.addEventListener('scroll', look, { passive: true });
    return () => {
      watch.disconnect();
      window.removeEventListener('scroll', look);
    };
  }, []);

  const open = () => setAbout(aboutOf(foot.current?.closest('.hz-sheet') ?? null, name));
  return (
    <footer ref={foot} className="hz-foot">
      <button type="button" className="hz-write" onClick={open}>
        {words.to(name)}
      </button>
      <p>
        <a href="/">{words.made}</a>
      </p>
      {near && about === undefined && (
        // Above the page, not in it: the page itself is measured, and what is fixed inside of it would hang on the page's own end.
        <button
          type="button"
          popover="manual"
          ref={(node) => node?.showPopover?.()}
          className="hz-write hz-write-near"
          onClick={open}
        >
          {words.to(name)}
        </button>
      )}
      {about !== undefined && (
        <Suspense>
          <WriteForm
            to={to}
            name={name}
            about={about}
            siteKey={siteKey}
            onClose={() => setAbout(undefined)}
          />
        </Suspense>
      )}
    </footer>
  );
}
