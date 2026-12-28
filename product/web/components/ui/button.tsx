import type { Route } from 'next';
import Link from 'next/link';
import styles from './ui.module.css';

/**
 * The one button of Hrizzup's own screens. `main` once on a screen, `plain` for the other choices, `quiet` for what may be
 * overlooked, `stop` for throwing away. With `href` it is a link that looks the same. `wait` keeps the word and lets a line run
 * along the lower edge, and the button stays where the keyboard left it.
 */
export type ButtonKind = 'main' | 'plain' | 'quiet' | 'stop';

type Shared = {
  kind?: ButtonKind;
  /** An icon in front of the word. */
  icon?: React.ReactNode;
  /** As wide as its box. */
  full?: boolean;
  /** Only for where it stands (margins, order), never for how it looks. */
  className?: string;
  children: React.ReactNode;
};

type AsButton = Shared & {
  href?: undefined;
  wait?: boolean;
} & Omit<React.ComponentPropsWithRef<'button'>, 'className' | 'children'>;

type AsLink = Shared & {
  href: string;
  wait?: undefined;
  /** `false`: the page behind it isn't fetched before somebody reaches for it. */
  prefetch?: false;
} & Omit<React.ComponentPropsWithRef<'a'>, 'className' | 'children' | 'href'>;

export function Button(props: AsButton | AsLink) {
  const { kind = 'plain', icon, full, className, children, wait, ...rest } = props;
  const look = [styles.button, styles[kind], full && styles.fill, className]
    .filter(Boolean)
    .join(' ');
  const inside = (
    <>
      {icon}
      <span>{children}</span>
    </>
  );
  if (rest.href !== undefined) {
    const { href, prefetch, ...link } = rest;
    return /^(https?:|mailto:|tel:)/.test(href) ? (
      <a {...link} href={href} className={look}>
        {inside}
      </a>
    ) : (
      <Link
        {...link}
        {...(prefetch === false ? { prefetch } : {})}
        href={href as Route}
        className={look}
      >
        {inside}
      </Link>
    );
  }
  const { onClick, type = 'button', ...button } = rest as Omit<AsButton, keyof Shared | 'wait'>;
  return (
    <button
      {...button}
      type={type}
      className={look}
      aria-busy={wait || undefined}
      aria-disabled={wait || button['aria-disabled']}
      // A waiting button is still there for the keyboard, but sends no form and does nothing twice.
      onClick={wait ? (event) => event.preventDefault() : onClick}
    >
      {inside}
    </button>
  );
}

/**
 * A button that is only an icon (undo, back, close, the three dots), or, with `word`, an icon over its word, as the studio's tools
 * are. `label` is always there: it is what a screen reader says and what shows when a mouse rests on it.
 */
export function IconButton({
  label,
  icon,
  word = false,
  pressed,
  mark,
  className,
  type = 'button',
  ...rest
}: {
  label: string;
  icon: React.ReactNode;
  word?: boolean;
  pressed?: boolean;
  /** Something new behind it: a dot. The words say so to a screen reader ("3 new"). */
  mark?: string;
  className?: string;
} & Omit<React.ComponentPropsWithRef<'button'>, 'className' | 'children' | 'aria-label'>) {
  return (
    <button
      {...rest}
      type={type}
      className={[styles.iconButton, word && styles.withWord, className].filter(Boolean).join(' ')}
      aria-label={mark ? `${label}, ${mark}` : word ? undefined : label}
      title={word ? undefined : label}
      aria-pressed={pressed}
    >
      {icon}
      {word && <span>{label}</span>}
      {mark && <span className={styles.mark} aria-hidden="true" />}
    </button>
  );
}
