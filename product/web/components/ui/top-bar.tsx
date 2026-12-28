import Link from 'next/link';
import styles from './ui.module.css';

/**
 * The quiet line on top of Hrizzup's own screens: the word, and at most three ways on. `here` marks the one somebody is on. The
 * studio has a bar of its own.
 */
export function TopBar({
  links = [],
  here,
  children,
}: {
  links?: readonly { href: string; says: string }[];
  here?: string;
  /** What stands at its right end, such as one button. */
  children?: React.ReactNode;
}) {
  return (
    <header className={styles.topBar}>
      <Link href="/" prefetch={false} className={styles.name}>
        Hrizzup
      </Link>
      {links.length > 0 && (
        <nav aria-label="Hrizzup">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              aria-current={link.href === here ? 'page' : undefined}
            >
              {link.says}
            </a>
          ))}
        </nav>
      )}
      {children && <div className={styles.topBarEnd}>{children}</div>}
    </header>
  );
}
