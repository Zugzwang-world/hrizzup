'use client';

import { type ReactElement, type ReactNode, useEffect, useRef } from 'react';
import { findLoader } from '../behaviours/index.ts';
import type { Json } from '../contract/types.ts';

/**
 * The client part of an element with a script (design, section 11.5): it draws the host `div` around the
 * view's markup, which arrives already rendered as `children`, and after hydration loads the version's
 * behaviour and runs it on the element's root. Its props are exactly `versionKey`, `instance`, `config` and
 * `children`: plain data, never the record, so a record's functions and the whole registry never cross to the
 * browser. It imports only `react` and the behaviours' loaders (and types, which never reach a bundle).
 *
 * - On success the host says `data-ik-ready="true"`; on a failed load or a throwing `mount` it says
 *   `data-ik-ready="failed"` and logs the `key@version`; the server's markup stays and other elements carry on.
 * - Cleaning up (before a remount, a navigation, React's development double mount) calls the behaviour's own
 *   cleanup, which puts the markup back as the server wrote it, and removes `data-ik-ready`. A cleanup that
 *   comes before the load has finished cancels the mount.
 */
export function BehaviourHost({
  versionKey,
  instance,
  config,
  children,
}: {
  readonly versionKey: string;
  readonly instance: string;
  readonly config: { readonly [slot: string]: Json };
  readonly children: ReactNode;
}): ReactElement {
  const host = useRef<HTMLDivElement>(null);
  // The config's text, so a new object with the same content (a refreshed page) doesn't remount the behaviour.
  const configText = JSON.stringify(config);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let cancelled = false;
    let undo: (() => void) | undefined;
    const fail = (error: unknown) => {
      if (cancelled) return;
      element.setAttribute('data-ik-ready', 'failed');
      console.error(
        `element ${versionKey}: its script failed (${error instanceof Error ? error.name : 'unknown'})`,
      );
    };
    const load = findLoader(versionKey);
    if (load) {
      load()
        .then((behaviour) => {
          if (cancelled) return;
          const root = element.firstElementChild;
          if (!(root instanceof HTMLElement)) throw new Error('no root');
          undo = behaviour.mount(root, {
            instance,
            config: JSON.parse(configText) as typeof config,
          });
          element.setAttribute('data-ik-ready', 'true');
        })
        .catch(fail);
    } else {
      fail(new Error('no script'));
    }
    return () => {
      cancelled = true;
      const stop = undo;
      undo = undefined;
      stop?.();
      element.removeAttribute('data-ik-ready');
    };
  }, [versionKey, instance, configText]);

  return (
    <div
      ref={host}
      className="ik-host"
      data-ik={versionKey}
      data-ik-instance={instance}
      data-ik-behaviour="true"
    >
      {children}
    </div>
  );
}
