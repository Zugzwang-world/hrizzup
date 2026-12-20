import { linkOk } from './links.ts';
import type { ElementRecord, Field } from './types.ts';

/**
 * The addresses of an element, for the forms of a page that machines read (docs/design/identity-machine.md, section 11.1): every
 * `link` and `profile_link` slot's value that the renderer would draw as a link, read in the record's declaration order. It
 * is the twin of `wordsOf`: that reads the words, this the addresses, and both from the same resolved slots, so a form says what
 * the page shows.
 *
 * - A slot's value counts only when it is a non-empty string that passes `linkOk(value, field)`, the check the view's own `SlotLink`
 *   makes again before it draws an `<a href>`; so a refused or empty value gives nothing, in the forms as on the page.
 * - A group's fields are read in declaration order, and a list's items in order, each item's own fields in turn.
 * - Each address appears once, at its first place. `profile` is true when any of its places is a profile link.
 *
 * Pure and React-free (`no-react.test.ts` walks the contract's imports), and tested against the rendered markup of every
 * record (`render/render.test.tsx`), so an address that a view draws from anywhere but a slot, or a slot this walk skips, fails there.
 */

export type ElementLink = { readonly href: string; readonly profile: boolean };

/** The addresses an element's slots hold, in reading order, each once. */
export function linksOf(
  record: ElementRecord,
  slots: { readonly [name: string]: unknown },
): ElementLink[] {
  const found = new Map<string, boolean>();
  const take = (field: Field, value: unknown): void => {
    switch (field.kind) {
      case 'link':
      case 'profile_link': {
        if (typeof value !== 'string' || value === '' || !linkOk(value, field)) return;
        found.set(value, (found.get(value) ?? false) || field.kind === 'profile_link');
        return;
      }
      case 'group': {
        if (typeof value !== 'object' || value === null || Array.isArray(value)) return;
        for (const [name, inner] of Object.entries(field.fields)) {
          if (Object.hasOwn(value, name)) take(inner, (value as { [name: string]: unknown })[name]);
        }
        return;
      }
      case 'list': {
        if (!Array.isArray(value)) return;
        for (const item of value) take(field.of, item);
        return;
      }
      default:
        return;
    }
  };
  for (const [name, slot] of Object.entries(record.slots)) {
    if (Object.hasOwn(slots, name)) take(slot, slots[name]);
  }
  return [...found].map(([href, profile]) => ({ href, profile }));
}
