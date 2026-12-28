import { type Json, ownRecords, type Thing } from '@hrizzup/page';
import { knownOf } from './known.ts';

/** What a thing can hold and how it may look, as its record says it: our own things and the shelf's elements alike. */
export type Choice = { name: string | number | boolean; label: string };
type Said = { ask?: string; label?: string; from?: string; need?: true };
export type Field = Said &
  (
    | { kind: 'text' | 'long_text'; max: number; line?: number; rows?: number; default?: string }
    | { kind: 'number'; min?: number; max?: number; default?: number }
    | { kind: 'boolean'; default?: boolean }
    | { kind: 'date' }
    | { kind: 'link' }
    | { kind: 'colour'; as?: string; default?: string }
    | { kind: 'choice'; options: readonly Choice[]; default?: Choice['name'] }
    | { kind: 'file'; of: 'picture' | 'cut' | 'ink' | 'sound' | 'model'; shape?: string }
    | { kind: 'doc'; max?: number }
    | { kind: 'list'; max: number; of: Field }
    | { kind: 'group'; fields: Fields }
  );
export type Fields = { readonly [name: string]: Field };
export type Rec = {
  key: string;
  version: number;
  name: string;
  says: string;
  fill: Fields;
  look: Fields;
  starts: readonly string[];
  /** An element's own file; our own things have none. */
  front?: { file: string };
};

const own = ownRecords as unknown as Readonly<Record<string, Rec>>;

/** The shelf's come a moment later (`known.ts`). */
export const recordOf = (thing: Pick<Thing, 'is' | 'ver'>): Rec | undefined =>
  own[thing.is] ?? knownOf(thing);

/** The fields of one line of a person's list, however the list is shown. */
export const itemFields: Fields = (() => {
  const items = own['own/list']?.fill.items;
  return items?.kind === 'list' && items.of.kind === 'group' ? items.of.fields : {};
})();

/** What a field holds when nobody has said anything yet. */
export function blank(field: Field): Json {
  switch (field.kind) {
    case 'text':
    case 'long_text':
      return field.default ?? '';
    case 'number':
      return field.default ?? field.min ?? 0;
    case 'boolean':
      return field.default ?? false;
    case 'choice':
      return field.default ?? field.options[0]?.name ?? '';
    case 'colour':
      return field.default ?? '';
    case 'list':
      return [];
    case 'group':
      return {};
    default:
      return '';
  }
}
