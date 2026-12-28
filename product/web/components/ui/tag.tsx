import { IconButton } from './button.tsx';
import { Icon } from './icons.tsx';
import styles from './ui.module.css';

/** A word that belongs to something. With `onRemove` it can be crossed out: what is remembered about somebody always can. */
export function Tag({
  children,
  onRemove,
  removeSays,
  isNew = false,
}: {
  children: string;
  onRemove?: () => void;
  /** What the cross says to a screen reader; "Cross out …" unless said otherwise. */
  removeSays?: string;
  isNew?: boolean;
}) {
  return (
    <span className={styles.tag}>
      {isNew && <span className={styles.newDot} aria-hidden="true" />}
      <span>{children}</span>
      {onRemove && (
        <IconButton
          label={removeSays ?? `Cross out ${children}`}
          icon={<Icon name="close" size={16} />}
          onClick={onRemove}
        />
      )}
    </span>
  );
}
