import type { FileFacts } from '@hrizzup/page';
import type { CSSProperties } from 'react';

type Props = {
  file: FileFacts | undefined;
  alt?: string;
  /** How much of the window's width it takes on a laptop, 1 for all of it. */
  share?: number;
  /** And on a phone. */
  phone?: number;
  /** On the first screen: fetched at once. */
  first?: boolean;
  className?: string;
  style?: CSSProperties;
};

/** The addresses a browser picks from, and what it is told about the width it will be shown at. */
export function sources(file: FileFacts, share: number, phone = 1) {
  const sizes = file.sizes ?? [];
  return sizes.length > 1
    ? {
        srcSet: sizes.map(([wide, url]) => `${url} ${wide}w`).join(', '),
        sizes: `(min-width: 700px) ${Math.max(Math.round(share * 100), 20)}vw, ${Math.round(phone * 100)}vw`,
      }
    : {};
}

/**
 * One of a person's pictures. Its room is kept before it arrives (width and height), filled with its own tiny blurred copy, so
 * nothing jumps. A picture that isn't here is a quiet field of the same size, never a broken sign.
 */
export function Picture({
  file,
  alt = '',
  share = 1,
  phone = 1,
  first = false,
  className,
  style,
}: Props) {
  if (!file?.url) {
    const coming = file?.wide && file.tall ? { aspectRatio: `${file.wide} / ${file.tall}` } : {};
    const print = file?.small
      ? { backgroundImage: `url("${file.small}")`, backgroundSize: 'cover' }
      : {};
    return (
      <span
        className="hz-gone"
        style={{ ...coming, ...print, ...style }}
        role="img"
        aria-label={alt}
      />
    );
  }
  const see = file.sort === 'cut' || file.sort === 'ink';
  return (
    // biome-ignore lint/performance/noImgElement: our own server makes the sizes; Next's image service would make them again, for money
    <img
      className={className}
      src={file.sizes?.at(-1)?.[1] ?? file.url}
      {...sources(file, share, phone)}
      alt={alt}
      width={file.wide}
      height={file.tall}
      decoding="async"
      loading={first ? 'eager' : 'lazy'}
      {...(first ? { fetchPriority: 'high' as const } : {})}
      draggable={false}
      style={
        see || !file.small
          ? style
          : { backgroundImage: `url("${file.small}")`, backgroundSize: 'cover', ...style }
      }
    />
  );
}
