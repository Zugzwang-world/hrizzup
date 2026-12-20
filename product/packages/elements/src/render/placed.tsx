import type { CSSProperties, ReactElement } from 'react';
import type { Json } from '../contract/types.ts';
import { findView } from '../views/index.ts';
import { BehaviourHost } from './behaviour-host.tsx';
import type { PreparedOk } from './prepare.ts';

/**
 * One element, drawn (design, section 11, rules 3 and 4): the host `div` around the version's view. The view is
 * called as a plain function inside `try`/`catch` (views are pure, with no hooks), so one broken element logs its
 * `key@version` and draws nothing instead of taking its page down. An element with a script is wrapped in
 * `BehaviourHost`, the one client component, which receives only plain data: the version key, the instance, the
 * resolved values of the slots its behaviour names, and the view's markup already rendered.
 */
export function PlacedElement({ element }: { readonly element: PreparedOk }): ReactElement | null {
  const { versionKey, instance, record, slots, style, hash } = element;
  const view = findView(versionKey);
  if (!view) {
    console.error(`element ${versionKey}: no view`);
    return null;
  }
  let content: ReactElement;
  try {
    content = view({
      slots: slots as never,
      root: Object.keys(style).length > 0 ? { style: style as CSSProperties } : {},
      id: (name) => `${name}--${instance}`,
    });
  } catch (error) {
    console.error(
      `element ${versionKey}: its view failed (${error instanceof Error ? error.name : 'unknown'})`,
    );
    return null;
  }
  if (record.behaviour) {
    const resolved = slots as { readonly [slot: string]: Json };
    const config: { [slot: string]: Json } = {};
    for (const name of record.behaviour.config) config[name] = resolved[name] as Json;
    return (
      <BehaviourHost
        key={`${versionKey}#${instance}#${hash}`}
        versionKey={versionKey}
        instance={instance}
        config={config}
      >
        {content}
      </BehaviourHost>
    );
  }
  return (
    <div className="ik-host" data-ik={versionKey} data-ik-instance={instance}>
      {content}
    </div>
  );
}
