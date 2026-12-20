import type { CSSProperties, ReactElement } from 'react';
import { View as AboutMeCard } from './content/about-me-card/v1.tsx';
import { View as BlogPostList } from './content/blog-post-list/v1.tsx';
import { View as DividerLaceRibbon } from './decorations/divider-lace-ribbon/v1.tsx';
import { View as AnimatedHeadingLinkBoxes } from './navigation/animated-heading-link-boxes/v1.tsx';
import { View as NamedRoomsLinkHub } from './navigation/named-rooms-link-hub/v1.tsx';
import { View as SidebarLinkBoxes } from './navigation/sidebar-link-boxes/v1.tsx';
import { View as ContactBulletRowEnvelope } from './social/contact-bullet-row-envelope/v1.tsx';
import { View as MoonPhase } from './widgets/moon-phase/v1.tsx';

/**
 * A view as the renderer calls it: any version's, with slots it has already checked. A view's own props name
 * its record's slots; `never` is what every such view accepts here.
 */
export type AnyView = (props: {
  readonly slots: never;
  readonly root: { readonly style?: CSSProperties };
  readonly id: (name: string) => string;
}) => ReactElement;

/** Every element version's view, by version key (design, section 10). */
export const views = {
  'content/about-me-card@1': AboutMeCard,
  'content/blog-post-list@1': BlogPostList,
  'decorations/divider-lace-ribbon@1': DividerLaceRibbon,
  'navigation/animated-heading-link-boxes@1': AnimatedHeadingLinkBoxes,
  'navigation/named-rooms-link-hub@1': NamedRoomsLinkHub,
  'navigation/sidebar-link-boxes@1': SidebarLinkBoxes,
  'social/contact-bullet-row-envelope@1': ContactBulletRowEnvelope,
  'widgets/moon-phase@1': MoonPhase,
} as const satisfies { readonly [versionKey: string]: AnyView };

/** The view for a version key, or `undefined`: a lookup never reaches the prototype. */
export function findView(versionKey: string): AnyView | undefined {
  return Object.hasOwn(views, versionKey)
    ? (views as { readonly [versionKey: string]: AnyView })[versionKey]
    : undefined;
}
