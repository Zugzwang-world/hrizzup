import { type Json, ownRecords, type Thing } from '@hrizzup/page';

/** What a thing can hold and how it may look, as its record says it: our own things and the shelf's elements alike. */
export type Choice = { name: string; label: string };
type Said = { ask?: string; label?: string; from?: string; need?: true };
export type Field = Said &
  (
    | { kind: 'text' | 'long_text'; max: number; line?: number; rows?: number; default?: string }
    | { kind: 'number'; min?: number; max?: number; default?: number }
    | { kind: 'boolean'; default?: boolean }
    | { kind: 'date' }
    | { kind: 'link' }
    | { kind: 'colour'; as?: string; default: string }
    | { kind: 'choice'; options: readonly Choice[]; default?: string }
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
};

const own = ownRecords as unknown as Readonly<Record<string, Rec>>;

export const recordOf = (thing: Pick<Thing, 'is'>): Rec | undefined => own[thing.is];

/** "the photo": how a line in the history names a thing. */
export function called(thing: Pick<Thing, 'is'>): string {
  const names: Record<string, string> = {
    'own/title': 'the title',
    'own/words': 'the words',
    'own/picture': 'the photo',
    'own/pictures': 'the photos',
    'own/cut': 'the cut-out',
    'own/ink': 'the drawing',
    'own/link': 'the link',
    'own/links': 'the links',
    'own/list': 'the list',
    'own/player': 'the song',
    'own/sound': 'the sound',
    'own/facts': 'the hours and place',
    'own/day': 'the day',
    'own/met': 'the people you met',
  };
  return names[thing.is] ?? recordOf(thing)?.name ?? 'it';
}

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
      return field.default;
    case 'list':
      return [];
    case 'group':
      return {};
    default:
      return '';
  }
}
