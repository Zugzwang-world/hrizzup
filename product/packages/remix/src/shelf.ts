/**
 * What this package reads of an element's record (`@hrizzup/shelf`) and of the page's own things. Only the shape, so both fit
 * as they are.
 */
export type Field = {
  readonly kind: string;
  readonly ask?: string;
  readonly label?: string;
  readonly from?: string;
  readonly need?: true;
  readonly max?: number;
  readonly min?: number;
  readonly line?: number;
  readonly rows?: number;
  readonly default?: unknown;
  readonly as?: string;
  readonly options?: readonly { readonly name: string; readonly label: string }[];
  readonly of?: Field | string;
  readonly fields?: { readonly [name: string]: Field };
};
export type Fields = { readonly [name: string]: Field };

export type Recipe = {
  readonly as: string;
  readonly to: string;
  readonly takes: string;
  readonly least?: number;
  readonly most?: number;
  readonly needs?: readonly string[];
};

export type Made = {
  readonly key: string;
  readonly version: number;
  readonly name: string;
  readonly says: string;
  readonly fill: Fields;
  readonly look: Fields;
  readonly starts: readonly string[];
  readonly about: readonly string[];
  readonly remix?: 'all' | 'look';
  readonly recipes?: readonly Recipe[];
  readonly job?: readonly string[];
  readonly kind?: string;
  readonly mood?: readonly string[];
  readonly loud?: string;
  readonly goes?: readonly string[];
  readonly size?: {
    readonly half?: boolean;
    readonly page?: true;
    readonly least?: number;
    readonly narrow?: number;
  };
  readonly tone?: readonly string[];
  readonly waits?: true;
  readonly bound?: readonly string[];
  readonly adds?: readonly string[];
};

/** All that can stand on a page: the elements, and our own things (`own/…`) with them. */
export type Shelf = {
  get(key: string, version?: number): Made | undefined;
};

/** Is it this one of the page's own things? */
export const isOwn = (record: Pick<Made, 'key'>, what: string): boolean =>
  record.key === `own/${what}`;
