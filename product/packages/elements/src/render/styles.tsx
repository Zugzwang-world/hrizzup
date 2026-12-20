import type { ReactElement } from 'react';
import type { StyleSheet } from './prepare.ts';

/**
 * Each stylesheet as `<style href="ik:<key>@<v>" precedence="ik">` (design, section 9): React hoists them into
 * `head`, writes each `href` once however many copies of an element the page has, keeps them across client
 * navigations, escapes any `</style` in the text and adds them before revealing a page that needs them.
 */
export function ElementStyles({
  styles,
}: {
  readonly styles: readonly StyleSheet[];
}): ReactElement {
  return (
    <>
      {styles.map((sheet) => (
        <style key={sheet.href} href={sheet.href} precedence="ik">
          {sheet.css}
        </style>
      ))}
    </>
  );
}
