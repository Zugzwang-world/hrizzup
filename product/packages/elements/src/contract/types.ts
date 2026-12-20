/**
 * The contract's shapes: what an element version's record holds, and what the validator answers
 * (docs/design/elements.md, sections 6.1 and 8.1). Plain types, no React, nothing that runs.
 */

/** What an element does on a page (PLAN.md line 10); allowed kinds are part of a version's contract. */
export type Kind = 'for_visitors' | 'with_visitors' | 'for_you';
export type TokenName = `--ik-${string}`;
export type LinkScheme = 'https' | 'http' | 'mailto' | 'tel';

export type TokenOption = {
  readonly name: string;
  readonly label: string;
  readonly value: string;
};

export type TokenSpec = { readonly label: string } & (
  | { readonly type: 'colour'; readonly default: string }
  | { readonly type: 'length'; readonly default: string; readonly nonNegative?: boolean }
  | {
      readonly type: 'time';
      readonly default: string;
      readonly minMs: number;
      readonly maxMs: number;
    }
  | {
      readonly type: 'number';
      readonly default: string;
      readonly min: number;
      readonly max: number;
      readonly integer?: boolean;
    }
  | { readonly type: 'font'; readonly default: string }
  | { readonly type: 'keyword'; readonly default: string; readonly options: readonly string[] }
  | { readonly type: 'choice'; readonly default: string; readonly options: readonly TokenOption[] }
);

export type ChoiceOption = { readonly name: string; readonly label: string };

export type Field = { readonly label: string } & (
  | {
      readonly kind: 'text';
      readonly min: number;
      readonly max: number;
      readonly pattern?: 'slug';
    }
  | { readonly kind: 'long_text'; readonly min: number; readonly max: number }
  | {
      readonly kind: 'number';
      readonly min: number;
      readonly max: number;
      readonly integer?: boolean;
    }
  | { readonly kind: 'boolean' }
  | { readonly kind: 'choice'; readonly options: readonly ChoiceOption[] }
  | { readonly kind: 'date' }
  | {
      readonly kind: 'link';
      readonly schemes?: readonly LinkScheme[];
      readonly required?: boolean;
      readonly max?: number;
    }
  | { readonly kind: 'profile_link'; readonly required?: boolean }
  | { readonly kind: 'list'; readonly of: Field; readonly min: number; readonly max: number }
  | { readonly kind: 'group'; readonly fields: { readonly [name: string]: Field } }
);

/** A top-level slot: a field and its default value, which must pass the field's own rules. */
export type Slot = Field & { readonly default: unknown };

export type DataContract = {
  /** One entry's shape. */
  readonly entry: { readonly [name: string]: Field };
  /** One entry per visitor, per choice, or no limit. */
  readonly per: 'visitor' | 'choice' | 'none';
  readonly moderation: 'before' | 'after';
  readonly visibility: 'public' | 'people';
};

export type Source = {
  readonly kind: 'source' | 'seen_on';
  readonly site: string;
  readonly url: string;
  readonly note: string;
};

/** Everything the validator can say is wrong, each with a stable code the API can return. */
export type ProblemCode =
  | 'not_json'
  | 'too_big'
  | 'not_object'
  | 'bad_keys'
  | 'too_many_tokens'
  | 'too_many_slots'
  | 'bad_name'
  | 'not_a_string'
  | 'unsafe_css'
  | 'unknown_element'
  | 'unknown_token'
  | 'unknown_slot'
  | 'missing_slot'
  | 'unknown_field'
  | 'missing_field'
  | 'wrong_type'
  | 'too_short'
  | 'too_long'
  | 'too_few'
  | 'too_many'
  | 'bad_text'
  | 'bad_pattern'
  | 'bad_value'
  | 'out_of_range'
  | 'unknown_choice'
  | 'unknown_font'
  | 'unknown_keyword'
  | 'bad_link'
  | 'bad_date'
  | 'rule';

/** A path looks like `tokens.--ik-bg` or `slots.facts[2].value`; `''` is the whole value. */
export type Problem = {
  readonly path: string;
  readonly code: ProblemCode;
  readonly rule?: string;
};

/** Plain JSON: what settings hold, and all a behaviour's config may hold. */
export type Json =
  | null
  | boolean
  | number
  | string
  | readonly Json[]
  | { readonly [name: string]: Json };

export type ElementRecord = {
  /** The kit's id, category/slug. */
  readonly key: string;
  /** 1 to 9,999. */
  readonly version: number;
  /** meta.json's name. */
  readonly name: string;
  /** meta.json's summary. */
  readonly summary: string;
  readonly kinds: readonly Kind[];
  readonly defaultKind: Kind;
  readonly tokens: { readonly [name: TokenName]: TokenSpec };
  readonly slots: { readonly [name: string]: Slot };
  /** The slots that carry its words, as paths (design 6.2, rule 9). */
  readonly words: readonly string[];
  /** Exactly when kinds holds with_visitors. */
  readonly data?: DataContract;
  /** Slot names its behaviour receives. */
  readonly behaviour: false | { readonly config: readonly string[] };
  /** A rule over the slots that spans fields (the blog's "at most 8 distinct tags"). */
  readonly refine?: (slots: { readonly [name: string]: unknown }) => readonly Problem[];
  readonly provenance: 'observed' | 'common-pattern';
  readonly sources: readonly Source[];
  readonly kit: { readonly commit: string; readonly path: string };
};

/**
 * What a field's value is, read off the field: `text`, `long_text`, `date`, `link` and
 * `profile_link` are strings; a number is a number; a choice is the union of its option names; a
 * list is a readonly array of its item's value; a group is an object of its fields' values.
 */
export type FieldValue<F> = F extends {
  readonly kind: 'text' | 'long_text' | 'date' | 'link' | 'profile_link';
}
  ? string
  : F extends { readonly kind: 'number' }
    ? number
    : F extends { readonly kind: 'boolean' }
      ? boolean
      : F extends {
            readonly kind: 'choice';
            readonly options: readonly { readonly name: infer N }[];
          }
        ? N
        : F extends { readonly kind: 'list'; readonly of: infer Item }
          ? readonly FieldValue<Item>[]
          : F extends { readonly kind: 'group'; readonly fields: infer Fields }
            ? { readonly [K in keyof Fields]: FieldValue<Fields[K]> }
            : never;

/** The value of every slot of a record: what a view's props are. */
export type SlotValues<R extends { readonly slots: { readonly [name: string]: unknown } }> = {
  readonly [K in keyof R['slots']]: FieldValue<R['slots'][K]>;
};
