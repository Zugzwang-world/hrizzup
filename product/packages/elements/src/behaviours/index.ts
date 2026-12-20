import type { Mount } from './types.ts';

/**
 * Each behaviour's loader, by version key (design, section 11.5): its own chunk, loaded once per page however
 * many copies there are. This map and the behaviours import nothing but types, so the browser never receives a
 * record, a view or the validator through them (`render/client-graph.test.ts` walks it).
 */
export const loaders: { readonly [versionKey: string]: () => Promise<{ readonly mount: Mount }> } =
  {
    'content/blog-post-list@1': () => import('./content/blog-post-list/v1.ts'),
    'widgets/moon-phase@1': () => import('./widgets/moon-phase/v1.ts'),
  };

/** The loader for a version key, or `undefined` when the version has no behaviour. */
export function findLoader(versionKey: string) {
  return Object.hasOwn(loaders, versionKey) ? loaders[versionKey] : undefined;
}
