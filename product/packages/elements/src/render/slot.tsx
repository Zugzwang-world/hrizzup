import { type CSSProperties, Fragment, type ReactElement, type ReactNode } from 'react';
import { type LinkField, linkOk, linkRel } from '../contract/links.ts';
import type { SlotValues } from '../contract/types.ts';

/**
 * What a view may use besides React's own types (design, section 10): its props, a link and a block of text.
 * Slot text reaches the page only as React text, which React escapes; every address goes through `SlotLink`,
 * which checks it again; nothing here writes HTML.
 */

/** A view's props, read off its record: the slots' values, the root's token overrides and the ID maker. */
export type ViewProps<R extends { readonly slots: { readonly [name: string]: unknown } }> = {
  readonly slots: SlotValues<R>;
  /** The token overrides, to spread on the element's root and nowhere else. */
  readonly root: { readonly style?: CSSProperties };
  /** Every `id`, and every reference to one, goes through this: `<name>--<instance>`. */
  readonly id: (name: string) => string;
};

/**
 * A link to a person's address. It runs the link rules again (`linkOk`) and draws `<a href rel>`; an address
 * that isn't set (`''`) or fails the rules draws `<a>` with no `href` and no `rel`, which the host sheet still
 * paints as a link, so an element looks the same before its addresses are filled in. It isn't focusable and
 * goes nowhere.
 */
export function SlotLink({
  value,
  field = {},
  className,
  children,
}: {
  readonly value: string;
  readonly field?: LinkField;
  readonly className?: string;
  readonly children: ReactNode;
}): ReactElement {
  if (value !== '' && linkOk(value, field)) {
    return (
      <a className={className} href={value} rel={linkRel(field)}>
        {children}
      </a>
    );
  }
  // biome-ignore lint/a11y/useValidAnchor: a link that isn't set yet draws as a link and goes nowhere, by design
  return <a className={className}>{children}</a>;
}

/**
 * Draws a list's items in order. The lists a view draws are fixed by the page's settings and never reordered, so
 * an item's place is its key.
 */
export function each<T>(
  items: readonly T[],
  draw: (item: T, index: number) => ReactNode,
): ReactElement {
  return (
    <>
      {items.map((item, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: the items are drawn once, in order, and never reordered
        <Fragment key={index}>{draw(item, index)}</Fragment>
      ))}
    </>
  );
}

/** A long text: its new lines become `<br>`, and nothing else is changed or interpreted. */
export function SlotText({ value }: { readonly value: string }): ReactElement {
  return each(value.split('\n'), (line, index) => (
    <>
      {index > 0 ? <br /> : null}
      {line}
    </>
  ));
}
