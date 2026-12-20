/**
 * The renderer's entry (`@hrizzup/elements/render`, design, section 11): getting elements ready, listing their
 * stylesheets once, and drawing each one. Usable from a server component (the sandbox's pages, P1.4's page) and
 * from a client component (P2's editor), since views are pure. `BehaviourHost`, the one client part, is used only
 * by `PlacedElement` and isn't exported.
 */
export { HOST_HREF, HOST_SHEET } from './host.ts';
export { PlacedElement } from './placed.tsx';
export {
  canonicalJson,
  type ElementInput,
  fnv1a,
  type Prepared,
  type PreparedOk,
  prepareElements,
  type StyleSheet,
} from './prepare.ts';
export { ElementStyles } from './styles.tsx';
