import { useId } from 'react';
import styles from './ui.module.css';

/**
 * On or off, at once: nothing to save afterwards. The whole line can be touched. It is a real checkbox, so it works in a form on the
 * server as well.
 */
export function Switch({
  label,
  help,
  className,
  id,
  ...input
}: {
  label: React.ReactNode;
  help?: React.ReactNode;
  className?: string;
} & Omit<React.ComponentPropsWithRef<'input'>, 'className' | 'type' | 'role'>) {
  const made = useId();
  const at = id ?? made;
  return (
    <div className={[styles.switch, className].filter(Boolean).join(' ')}>
      <label htmlFor={at}>
        <span>{label}</span>
        {help && <small id={`${at}-help`}>{help}</small>}
      </label>
      <input
        {...input}
        id={at}
        type="checkbox"
        // biome-ignore lint/a11y/useAriaPropsForRole: a checkbox's own state is what a screen reader hears as on or off.
        role="switch"
        aria-describedby={help ? `${at}-help` : undefined}
      />
    </div>
  );
}
