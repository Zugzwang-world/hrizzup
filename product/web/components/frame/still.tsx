import { contrast, type Hex, READABLE } from '@hrizzup/core';
import type { Page } from '@hrizzup/page';
import { type ElementRecord, stillAt } from '@hrizzup/shelf';
import type { CSSProperties, ReactNode, Ref } from 'react';
import css from './frame.module.css';
import { Still } from './photo.tsx';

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
  /** What stands there in place of a photograph (`aheadOf`). */
  ahead?: ReactNode;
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
  const { record, page, view = 'front', still, first, touch, base, box, children, ahead } = props;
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

  const photo = (turn: number) => (view === 'full' ? null : (still ?? stillAt(record, turn, base)));

  return (
    <div className={classes.filter(Boolean).join(' ')} style={style} data-is={record.key}>
      <div className={`${css.box} ${css[`turn${turn}`] ?? ''}`} ref={box}>
        {ahead ?? (
          <Still
            name={record.name}
            narrow={photo(0)}
            wide={photo(turn)}
            colours={{ background: paper, color: readableOn(paper, ink) }}
            {...{ turn, first }}
          />
        )}
        {children}
      </div>
    </div>
  );
}

/** The page's own ink where it can be read on this paper, otherwise black or white. */
export function readableOn(paper: string, ink: string): string {
  // a colour nobody can work with is no reason to lose the page
  if (![paper, ink].every((one) => /^#[0-9a-f]{6}$/i.test(one))) return ink;
  const reads = (colour: string) => contrast(colour as Hex, paper as Hex) >= READABLE;
  return reads(ink) ? ink : reads('#000000') ? '#000000' : '#ffffff';
}
