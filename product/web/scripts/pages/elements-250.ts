import { pim } from './pim.ts';
import type { PageElement, PageFile } from './types.ts';

/**
 * `elements_250`: the largest page the database allows (docs/design/pages.md, section 5.4, rule 5), a business's page that is
 * unlisted, so it is `noindex` and in no list. Its root link holds exactly 250 elements, each a copy of one of `pim`'s, settings and
 * all, so nothing here is new content to check:
 *
 * - the first 188 cycle through `pim`'s six elements without a behaviour, in `pim`'s order;
 * - the last 62 alternate the blog list and the moon, so only a behaviour ever sits below a behaviour (section 8, rule 4).
 *
 * Its copies repeat the same settings, so its compressed bytes are a floor for a real 250-element page. What it measures is the
 * work 250 elements make: styling, layout, hydration and raw size.
 */

const COUNT = 250;
const PLAIN = 188;
const WITHOUT_BEHAVIOUR = ['about', 'ribbon', 'headings', 'rooms', 'sidebar', 'contact'] as const;
const WITH_BEHAVIOUR = ['notes', 'moon'] as const;

const sourceOf = (index: number): string =>
  index < PLAIN
    ? (WITHOUT_BEHAVIOUR[index % WITHOUT_BEHAVIOUR.length] as string)
    : (WITH_BEHAVIOUR[(index - PLAIN) % WITH_BEHAVIOUR.length] as string);

const names = Array.from({ length: COUNT }, (_, index) => `e${String(index + 1).padStart(3, '0')}`);

const elements: Record<string, PageElement> = {};
names.forEach((name, index) => {
  const source = pim.elements[sourceOf(index)];
  if (!source) throw new Error(`${sourceOf(index)} is not one of pim's elements`);
  elements[name] = structuredClone(source);
});

export const elements250: PageFile = {
  username: 'elements_250',
  kind: 'business',
  displayName: 'Elements at scale (a test page)',
  listed: false,
  links: [{ slug: null, title: null, listed: true, elements: names }],
  elements,
};
