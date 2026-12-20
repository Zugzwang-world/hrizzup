import type { ElementRecord } from '../contract/types.ts';
import { record as aboutMeCard } from './content/about-me-card/v1.ts';
import { record as blogPostList } from './content/blog-post-list/v1.ts';
import { record as dividerLaceRibbon } from './decorations/divider-lace-ribbon/v1.ts';
import { record as animatedHeadingLinkBoxes } from './navigation/animated-heading-link-boxes/v1.ts';
import { record as namedRoomsLinkHub } from './navigation/named-rooms-link-hub/v1.ts';
import { record as sidebarLinkBoxes } from './navigation/sidebar-link-boxes/v1.ts';
import { record as contactBulletRowEnvelope } from './social/contact-bullet-row-envelope/v1.ts';
import { record as moonPhase } from './widgets/moon-phase/v1.ts';

/**
 * Every element version in the repository, keyed by its version key, `"<key>@<version>"` (code calls it
 * `versionKey`, never `ref`, which React reserves for refs). A version counts as released once a call can place it
 * on a page (design, section 2); until then P1.3b may withdraw one that fails its screen check.
 */
export const records = {
  'content/about-me-card@1': aboutMeCard,
  'content/blog-post-list@1': blogPostList,
  'decorations/divider-lace-ribbon@1': dividerLaceRibbon,
  'navigation/animated-heading-link-boxes@1': animatedHeadingLinkBoxes,
  'navigation/named-rooms-link-hub@1': namedRoomsLinkHub,
  'navigation/sidebar-link-boxes@1': sidebarLinkBoxes,
  'social/contact-bullet-row-envelope@1': contactBulletRowEnvelope,
  'widgets/moon-phase@1': moonPhase,
} as const satisfies { readonly [versionKey: string]: ElementRecord };

/** `"<key>@<version>"`: what the registry, the generated styles and the page's host call a version. */
export function versionKey(key: string, version: number): string {
  return `${key}@${version}`;
}

/** The record for `(key, version)`, or `undefined`: a lookup never reaches the prototype. */
export function findRecord(key: string, version: number): ElementRecord | undefined {
  const name = versionKey(key, version);
  return Object.hasOwn(records, name)
    ? (records as { readonly [versionKey: string]: ElementRecord })[name]
    : undefined;
}

/** Every record, in the registry's order. */
export const allRecords: readonly ElementRecord[] = Object.values(records);
