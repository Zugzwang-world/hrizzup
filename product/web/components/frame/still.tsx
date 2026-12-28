import { contrast, type Hex, READABLE } from '@hrizzup/core';
import type { Page } from '@hrizzup/page';
import { type ElementRecord, stillAt } from '@hrizzup/shelf';
import type { CSSProperties, ReactNode, Ref } from 'react';
import { preload } from 'react-dom';
import css from './frame.module.css';

const NARROW = 0.6;
const WIDE = 1.778;
const TURN = 640;

export type StandingProps = {
  record: ElementRecord;
  /** For its own ink and paper, when there is no photograph. */
  page: Page;
  view?: 'front' | 'full';
  /** The photograph of this very thing. Without one, the element's own still from the shelf stands in. */
  still?: string | null | undefined;
  /** On the first screen: its still is asked for at once. */
  first?: boolean | undefined;
  /** It fills its band instead of bringing its own height. */
  fills?: boolean | undefined;
  touch?: boolean;
  /** Where elements are served; only a test bench says so. */
  base?: string | undefined;
  box?: Ref<HTMLDivElement>;
  children?: ReactNode;
};

/**
 * An element in its place, before it runs and wherever it never does: a box of its own shape with its photograph in it. It needs no
 * script, so a page seen through a window can be drawn by the server alone. What runs lies over it, as `children`.
 */
export function Standing(props: StandingProps) {
  const { record, page, view = 'front', still, first, touch, base, box, children } = props;
  const [, paper, ink] = page.look.colours;
  const { size = {}, front } = record;
  const turn = size.turn ?? TURN;
  const fills = props.fills || view === 'full';
  /** It says how tall it is, unless it fills its band or the whole window. */
  const says = !fills && (!record.small || size.page === true);
  const classes = [
    css.holder,
    says && css.says,
    record.clear && css.clear,
    fills && css.fills,
    touch && css.touch,
  ];
  const style = {
    '--narrow': size.narrow ?? NARROW,
    '--wide': size.wide ?? WIDE,
    ...(size.most ? { '--most': `${size.most}px` } : {}),
    ...(front?.tall
      ? { '--tall-phone': `${front.tall.phone}px`, '--tall-laptop': `${front.tall.laptop}px` }
      : {}),
  } as CSSProperties;

  return (
    <div className={classes.filter(Boolean).join(' ')} style={style} data-is={record.key}>
      <div className={`${css.box} ${css[`turn${turn}`] ?? ''}`} ref={box}>
        <Still
          name={record.name}
          narrow={view === 'full' ? null : (still ?? stillAt(record, 0, base))}
          wide={view === 'full' ? null : (still ?? stillAt(record, turn, base))}
          colours={{ background: paper, color: readableOn(paper, ink) }}
          {...{ turn, first }}
        />
        {children}
      </div>
    </div>
  );
}

type StillProps = {
  name: string;
  narrow: string | null;
  wide: string | null;
  colours: { background: string; color: string };
  turn: number;
  first?: boolean | undefined;
};

/**
 * What stands there before the element does, and without any script: its photograph, or, when there is none, its name on the page's
 * own paper. Stills are ours, made in the sizes they are shown in, so the image service has nothing to add.
 */
function Still({ name, narrow, wide, colours, turn, first }: StillProps) {
  if (!narrow) {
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
      {...now}
    />
  ));
}

/** The page's own ink where it can be read on this paper, otherwise black or white. */
function readableOn(paper: string, ink: string): string {
  // a colour nobody can work with is no reason to lose the page
  if (![paper, ink].every((one) => /^#[0-9a-f]{6}$/i.test(one))) return ink;
  const reads = (colour: string) => contrast(colour as Hex, paper as Hex) >= READABLE;
  return reads(ink) ? ink : reads('#000000') ? '#000000' : '#ffffff';
}
