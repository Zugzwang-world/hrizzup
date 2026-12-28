import { type Drawing, isSet, isWay, letters, loadSet, type Part } from '@hrizzup/letters';
import type { Dressed, Look } from '@hrizzup/remix';
import { type CSSProperties, createElement, type ReactElement, Suspense, use } from 'react';
import { LETTER_ART } from './art.ts';
import styles from './letters.module.css';

/** What a title is made of: the page's letters and colours. `lettersOf` gives all of it from a look. */
export type TitleLook = {
  readonly way: string;
  readonly set: string;
  readonly ink: string;
  readonly shade?: string;
  readonly second?: string;
  readonly ground?: string;
  readonly five?: readonly string[];
  readonly worn?: number;
  readonly lit?: number;
};

export type LettersProps = TitleLook & {
  readonly text: string;
  readonly size?: 'small' | 'normal' | 'big' | 'huge';
  readonly align?: 'left' | 'middle' | 'right';
  /** What it is for a screen reader and a search engine. */
  readonly as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  /** A person's own photographs, for letters cut out of them. */
  readonly photos?: readonly string[];
  readonly seed?: number;
};

/** The title's look from a page's look, with its dials turned (`dress(look)`). */
export function lettersOf(look: Pick<Look, 'letters'>, dressed: Dressed): TitleLook {
  return {
    way: look.letters.way,
    set: look.letters.set,
    ink: look.letters.ink ?? dressed.accent,
    shade: look.letters.shade ?? dressed.ink,
    second: dressed.second,
    ground: dressed.ground,
    five: [dressed.ground, dressed.paper, dressed.ink, dressed.accent, dressed.second],
    worn: dressed.wear,
    lit: dressed.lit,
  };
}

const camel = (name: string) =>
  name === 'class'
    ? 'className'
    : name.startsWith('aria-')
      ? name
      : name.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());

/** A drawing's parts as React elements: no markup is ever written by hand, so nothing in a title can be one. */
export function drawn(one: Part | string, key?: number): ReactElement | string {
  if (typeof one === 'string') return one;
  const set: Record<string, unknown> = { key };
  for (const [name, value] of Object.entries(one.set)) set[camel(name)] = value;
  return createElement(one.tag, set, ...one.in.map((child, at) => drawn(child, at)));
}

/** How many capitals fit beside each other on a phone and on a laptop, by size. `huge` fills its room instead. */
const LINES = { small: [17, 28], normal: [11.4, 16.5], big: [6.8, 8.4] } as const;
/** These fill every line to the same width, as a poster does. */
const FILLS = new Set(['paint', 'cut', 'sticker']);

function Title(props: LettersProps) {
  const { text, size = 'normal', align = 'left', way, photos } = props;
  const set = use(loadSet(props.set));
  const make = (narrow: boolean): Drawing | null => {
    const line = size === 'huge' ? undefined : LINES[size][narrow ? 0 : 1];
    return letters(text, set, {
      ...props,
      way,
      art: photos ? { ...LETTER_ART, photos } : LETTER_ART,
      room: narrow ? 1.9 : 4.6,
      line,
      most: size === 'huge' ? 5 : 7,
      fit: FILLS.has(way) && (size === 'huge' || size === 'big') ? 'fill' : 'same',
      align,
      seed: props.seed ?? 1,
    });
  };
  const narrow = make(true);
  if (!narrow) return <Plain {...props} />;
  const wide = make(false) ?? narrow;
  const one = narrow.rows === wide.rows;
  const show = (drawing: Drawing, className: string | undefined) => (
    <span
      className={className}
      style={{ '--share': drawing.cap, '--ratio': drawing.ratio } as CSSProperties}
    >
      {drawn(drawing.svg)}
    </span>
  );
  return (
    <>
      <span className={styles.said}>{text}</span>
      {show(one ? wide : narrow, one ? styles.both : styles.narrow)}
      {one ? null : show(wide, styles.wide)}
    </>
  );
}

function Plain({ text }: Pick<LettersProps, 'text'>) {
  return (
    <span className={styles.plain} dir="auto">
      {text}
    </span>
  );
}

/**
 * A title in a page's own letters. Drawn on the server too, so it is there in the first HTML and needs no code in the
 * browser; the words themselves stand beside the drawing for screen readers, search and copying. Words its lettering can't
 * write (Thai, Greek, Hindi) are set in the page's ordinary type. It takes the width it is given, and never more.
 */
export function Letters(props: LettersProps) {
  const { as: Tag = 'h2', size = 'normal', align = 'left', way, text } = props;
  const made = isWay(way) && way !== 'plain' && (isSet(props.set) || way === 'bulbs');
  return (
    <Tag className={styles.title} data-size={size} data-align={align}>
      {made ? (
        <Suspense fallback={<Plain text={text} />}>
          <Title {...props} />
        </Suspense>
      ) : (
        <Plain text={text} />
      )}
    </Tag>
  );
}

/** Fetches a lettering ahead, on a finger's way to it, so the title changes at once. */
export const readyLetters = (set: string): void => {
  loadSet(set);
};
