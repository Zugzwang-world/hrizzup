'use client';

import { type ReactNode, useState } from 'react';
import { away, placeOf } from './links.ts';
import { outsidePlayer } from './players.ts';

/**
 * A song or a film from somewhere else. Until it is touched there is only its sleeve, ours, and nothing is asked of the other place;
 * then its own official player opens where the sleeve was.
 */
export function Player({
  link,
  title,
  still,
  children,
}: {
  link: string;
  title: string;
  still: boolean;
  children: ReactNode;
}) {
  const [plays, setPlays] = useState(false);
  const outside = outsidePlayer(link);
  if (!outside) {
    return (
      <a className="hz-play" {...away(link)}>
        {children}
        <span className="hz-play-says">Open at {placeOf(link)}</span>
      </a>
    );
  }
  if (plays) {
    return (
      <iframe
        className="hz-outside"
        src={outside.src}
        title={`${title}, at ${outside.name}`}
        allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
        referrerPolicy="strict-origin-when-cross-origin"
        style={outside.tall === 'film' ? { aspectRatio: '16 / 9' } : { height: outside.tall }}
      />
    );
  }
  return (
    // A link for whoever has no code in the browser, and for machines; a tap plays it here.
    <a
      className="hz-play"
      href={away(link).href}
      target="_blank"
      rel={away(link).rel}
      onClick={(event) => {
        if (still || event.metaKey || event.ctrlKey) return;
        event.preventDefault();
        setPlays(true);
      }}
    >
      {children}
      <span className="hz-play-says">Play, from {outside.name}</span>
    </a>
  );
}
