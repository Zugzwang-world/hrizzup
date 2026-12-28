'use client';

import { useState } from 'react';
import { preload } from 'react-dom';
import css from './frame.module.css';

type StillProps = {
  name: string;
  narrow: string | null;
  wide: string | null;
  colours: { background: string; color: string };
  turn: number;
  first?: boolean | undefined;
};

/**
 * What stands there before the element does, and without any script: its photograph, or, when there is none or it doesn't come, its
 * name on the page's own paper. Stills are ours, made in the sizes they are shown in, so the image service has nothing to add.
 */
export function Still({ name, narrow, wide, colours, turn, first }: StillProps) {
  const [lost, setLost] = useState<string>();
  /** One that doesn't come leaves no torn picture. It may have failed before the page was awake to hear of it. */
  const hears = {
    onError: () => setLost(narrow ?? ''),
    ref: (image: HTMLImageElement | null) => {
      if (image?.complete && image.currentSrc && image.naturalWidth === 0) setLost(narrow ?? '');
    },
  };
  if (!narrow || lost === narrow) {
    return (
      <p className={css.stand} style={colours}>
        {name}
      </p>
    );
  }
  const now = first ? { fetchPriority: 'high' as const } : {};
  if (!wide || wide === narrow) {
    return (
      // biome-ignore lint/performance/noImgElement: see above
      <img
        className={css.still}
        src={narrow}
        alt={name}
        loading={first ? 'eager' : 'lazy'}
        decoding="async"
        {...hears}
        {...now}
      />
    );
  }
  // Which of the two shows hangs on the box, which only the styles know, and a browser fetches a lazy one only when it shows. On the
  // first screen the window's width tells it early enough.
  if (first) {
    const early = { as: 'image', fetchPriority: 'high' } as const;
    preload(narrow, { ...early, media: `(max-width: ${turn - 0.02}px)` });
    preload(wide, { ...early, media: `(min-width: ${turn}px)` });
  }
  return [[narrow, css.onlyNarrow] as const, [wide, css.onlyWide] as const].map(([src, only]) => (
    // biome-ignore lint/performance/noImgElement: see above
    <img
      key={src}
      className={`${css.still} ${only}`}
      src={src}
      alt={name}
      loading="lazy"
      decoding="async"
      {...hears}
      {...now}
    />
  ));
}
