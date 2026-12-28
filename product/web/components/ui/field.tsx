import { type InputHTMLAttributes, type TextareaHTMLAttributes, useId } from 'react';

type Shared = {
  label: string;
  /** What went wrong, in plain words. */
  wrong?: string;
  hint?: string;
};
export type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> & Shared;
export type TextAreaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> & Shared;

export function Field({ label, wrong, hint, ...rest }: FieldProps) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <input
        {...rest}
        id={id}
        aria-invalid={wrong ? true : undefined}
        aria-describedby={`${id}-says`}
      />
      <p id={`${id}-says`}>{wrong ?? hint}</p>
    </div>
  );
}

/** Words of more than one line. With `maxLength` it says how many letters are left, from 80 per cent on. */
export function TextArea({ label, wrong, hint, ...rest }: TextAreaProps) {
  const id = useId();
  const used = String(rest.value ?? '').length;
  const left =
    rest.maxLength !== undefined && used >= rest.maxLength * 0.8
      ? `${rest.maxLength - used} letters left`
      : undefined;
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <textarea
        {...rest}
        id={id}
        aria-invalid={wrong ? true : undefined}
        aria-describedby={`${id}-says`}
      />
      <p id={`${id}-says`}>{wrong ?? left ?? hint}</p>
    </div>
  );
}
