import type { CSSProperties } from 'react';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import { findView } from './index.ts';

/**
 * Test helper: a view's markup as a page would hold it, for a version key and its slot values, with the IDs
 * made unique by the instance (`<name>--<instance>`), as the renderer does.
 */
export function viewMarkup(
  key: string,
  slots: unknown,
  options: {
    readonly instance?: string;
    readonly style?: CSSProperties;
    /** The markup a server sends for hydration (with React's separators between texts), not the plain kind. */
    readonly hydratable?: boolean;
  } = {},
): string {
  const view = findView(key);
  if (!view) throw new Error(`no view for ${key}`);
  const instance = options.instance ?? 'default';
  const draw = options.hydratable ? renderToString : renderToStaticMarkup;
  return draw(
    view({
      slots: slots as never,
      root: options.style ? { style: options.style } : {},
      id: (name) => `${name}--${instance}`,
    }),
  );
}
