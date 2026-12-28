import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonKind = 'main' | 'plain' | 'quiet' | 'stop';
export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  kind?: ButtonKind;
  /** Something is under way: the button stays, says so to a screen reader, and can't be pressed twice. */
  wait?: boolean;
};

export function Button({ kind = 'plain', wait = false, disabled, type, ...rest }: ButtonProps) {
  return (
    <button
      {...rest}
      type={type ?? 'button'}
      data-kind={kind}
      aria-busy={wait || undefined}
      disabled={disabled || wait}
    />
  );
}

export type IconButtonProps = Omit<ButtonProps, 'children'> & {
  /** What it does, for everybody who can't see the icon. */
  label: string;
  icon: ReactNode;
};

export function IconButton({ label, icon, ...rest }: IconButtonProps) {
  return (
    <Button {...rest} aria-label={label} title={label}>
      {icon}
    </Button>
  );
}
