import type { ElementRecord } from '@hrizzup/shelf';

/** What the shelf knows of one element. Its shape is written once, in `@hrizzup/shelf`; our own things (`own.ts`) use the same. */
export type { Choice, ElementRecord, Field, Fields, Recipe } from '@hrizzup/shelf';

/** Where records are looked up. `@hrizzup/shelf`'s shelves are one; a test can hand in its own. */
export type Records = { get(is: string, ver: number): ElementRecord | undefined };
