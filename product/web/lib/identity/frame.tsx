import {
  type ElementInput,
  ElementStyles,
  PlacedElement,
  type Prepared,
  prepareElements,
} from '@hrizzup/elements/render';
import type { ReactElement } from 'react';
import type { PageModel, View } from './model.ts';

/**
 * The page around the elements (docs/design/pages.md, section 4): a **placeholder** until the design chat's layout vocabulary
 * (open question 1). It draws with the browser's own default text styles and font, and its only values of its own are four
 * placeholders, there so that every screen fits and every element gets the width its sandbox page was checked at: a 58rem column,
 * the sandbox's padding, a 2rem gap between elements, and the light scheme the elements already pin. No site header, footer or
 * Hrizzup mark: the page is the owner's.
 *
 * The page's one `h1` is always the account's display name, drawn here, visible. No element draws an `h1` (the kit's rule).
 * Nothing of the members' view is drawn: no draft, no for-you element, no placeholder for an element the code doesn't have.
 */

/** What the frame's sheet is called (`<style href="hz:frame@1" precedence="hz">`): React writes each `href` once. */
export const FRAME_HREF = 'hz:frame@1';

/**
 * The frame's sheet, its whole text. Every selector is a `.hz-` class or a child chain from one, so nothing reaches inside an
 * `.ik-host` (elements.md, section 9: nothing styles a host from outside). `font-size: 1rem` and `text-size-adjust: 100%` come right
 * after `all: initial`, as in the host sheet, since `all: initial` would otherwise put the text back to 16 px whatever the reader's
 * text size, and at 200% the frame's heading and links wouldn't grow. No `font-family`: the browser's default font, the same one the
 * elements start from. `all: revert` gives the frame's own heading, list and links the browser's defaults, beating Tailwind's
 * preflight, which sits in a layer. `Canvas`, `CanvasText` and `color-scheme: light` are the browser's own light colours, matching
 * the host sheet's pinned light scheme, so a phone in dark mode sees what a phone in light mode does.
 */
export const FRAME_SHEET = [
  '.hz-page{all:initial;font-size:1rem;-webkit-text-size-adjust:100%;text-size-adjust:100%;display:block;min-height:100dvh;background:Canvas;color:CanvasText;color-scheme:light}',
  '.hz-column{display:block;box-sizing:border-box;width:100%;max-width:58rem;margin-inline:auto;padding:1.5rem 1rem}',
  '@media (min-width:40rem){.hz-column{padding:2rem 1.5rem}}',
  '.hz-name,.hz-views,.hz-views>ul,.hz-views>ul>li,.hz-views>ul>li>a{all:revert}',
  '.hz-name,.hz-views>ul>li>a{overflow-wrap:anywhere}',
  '.hz-elements{display:grid;grid-template-columns:minmax(0,1fr);row-gap:2rem}',
  '.hz-slot{min-width:0}',
].join('\n');

/** What the frame draws: the parts of a found page's model that it needs. */
export type FrameProps = Pick<
  PageModel & { kind: 'page' },
  'displayName' | 'account' | 'views' | 'elements'
>;

/** Where an element that can't be drawn is reported: its account, its key and version, and why, never its settings. */
export type Skipped = (detail: {
  account: string;
  element: string;
  reason: 'unknown_element' | 'bad_settings';
}) => void;

const logSkipped: Skipped = (detail) => console.error('identity page element skipped', detail);

/**
 * What the renderer makes of a page's elements, in the owner's order: only the ones that drew (`ok`). An element the code doesn't
 * have (a version from a newer deployment) and one whose settings the renderer's own check refuses are skipped for visitors and
 * reported once each, with the account's ID, the key, the version and the reason.
 */
export function drawable(
  account: string,
  elements: readonly ElementInput[],
  skipped: Skipped = logSkipped,
): {
  styles: ReturnType<typeof prepareElements>['styles'];
  drawn: Extract<Prepared, { ok: true }>[];
} {
  const { styles, elements: prepared } = prepareElements(elements);
  const drawn: Extract<Prepared, { ok: true }>[] = [];
  prepared.forEach((result, at) => {
    if (result.ok) {
      drawn.push(result);
      return;
    }
    const source = elements[at] as ElementInput;
    skipped({ account, element: `${source.key}@${source.version}`, reason: result.reason });
  });
  return { styles, drawn };
}

function Views({ views }: { views: readonly View[] }): ReactElement {
  return (
    <nav className="hz-views" aria-label="Views">
      <ul>
        {views.map((view) => (
          <li key={view.href}>
            <a href={view.href} {...(view.current ? { 'aria-current': 'page' as const } : {})}>
              {view.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * The frame, drawn: the display name as the one `h1`, the views as a plain list when there are two or more (plain `<a>`, so a
 * visit is a full page load and never Next.js's client router, which keeps a visited page for 300 seconds), then each element in
 * its own slot. A page with nothing to draw is the name alone.
 */
export function Frame({ displayName, account, views, elements }: FrameProps): ReactElement {
  const { styles, drawn } = drawable(account, elements);
  return (
    <>
      <style href={FRAME_HREF} precedence="hz">
        {FRAME_SHEET}
      </style>
      <ElementStyles styles={styles} />
      <div className="hz-page" data-page="identity">
        <main className="hz-column">
          <h1 className="hz-name">{displayName}</h1>
          {views.length >= 2 ? <Views views={views} /> : null}
          {drawn.length > 0 ? (
            <div className="hz-elements">
              {drawn.map((element) => (
                <div className="hz-slot" key={element.instance}>
                  <PlacedElement element={element} />
                </div>
              ))}
            </div>
          ) : null}
        </main>
      </div>
    </>
  );
}
