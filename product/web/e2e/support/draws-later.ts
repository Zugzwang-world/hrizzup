import type { Page } from '@playwright/test';

/**
 * What the Screen check and the Speed check need because identity pages draw their slots later (docs/design/pages-speed.md,
 * sections 6.2 and 6.3): a slot far below the window is skipped (`content-visibility: auto`), so its boxes aren't there to look at.
 * The checks' own sheet makes every slot draw, as a reader does by scrolling, so the layout checks, the pictures and the contrast
 * audits see the whole page. Nothing here ever makes a check see less.
 */

/**
 * The checks' sheet. It only ever makes a check see more, and it leaves `hidden` alone (`hidden="until-found"` is
 * `content-visibility: hidden`, which a reader doesn't see either).
 */
export const SHOW_ALL_SHEET = '*:not([hidden]){content-visibility:visible!important}';

/**
 * Script text that adopts `SHOW_ALL_SHEET` on the document (a constructed sheet, appended to `document.adoptedStyleSheets`). It
 * is safe before or after the page loads, and it never touches the DOM React owns: no node is added to the page.
 */
export const SHOW_ALL_SCRIPT = `(() => {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(${JSON.stringify(SHOW_ALL_SHEET)});
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
})()`;

/** Draws every slot: adopts the checks' sheet, then waits two animation frames for the page to be laid out. */
export async function showAll(page: Page): Promise<void> {
  await page.evaluate(SHOW_ALL_SCRIPT);
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
}

/**
 * One line for each `.hz-slot` whose box meets the window but whose `.ik-host` is skipped (fails `checkVisibility` with
 * `contentVisibilityAuto`): every slot on, or just below, the first screen must be drawn at first paint (design, section 7, edge
 * case 1). The slot's own box is never "inside" a skipped subtree, so the host is asked, never the slot.
 */
export function drawnFirstScreen(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const problems: string[] = [];
    const slots = [...document.querySelectorAll<HTMLElement>('.hz-slot')];
    slots.forEach((slot, at) => {
      const box = slot.getBoundingClientRect();
      if (box.bottom <= 0 || box.top >= window.innerHeight) return;
      const host = slot.querySelector<HTMLElement>('.ik-host');
      if (!host) {
        problems.push(`slot ${at + 1} has no element`);
        return;
      }
      if (!host.checkVisibility({ contentVisibilityAuto: true })) {
        problems.push(
          `slot ${at + 1} (${host.getAttribute('data-ik')}) meets the window but isn't drawn`,
        );
      }
    });
    return problems;
  });
}

/**
 * Whether the page's last slot is skipped, which is what "draws later" means: true when the page has slots and its last one's host
 * fails `checkVisibility` with `contentVisibilityAuto`. `/elements_250`'s last slot is far below any window the checks use.
 */
export function lastSlotSkipped(page: Page): Promise<boolean> {
  return page.evaluate(() => {
    const slots = [...document.querySelectorAll<HTMLElement>('.hz-slot')];
    const host = slots.at(-1)?.querySelector<HTMLElement>('.ik-host');
    return host ? !host.checkVisibility({ contentVisibilityAuto: true }) : false;
  });
}

/**
 * One line for each slot drawn on the first screen that takes a click it shouldn't, or lets one through that it shouldn't:
 * - `elementFromPoint` 8 px above the host's top edge, at the host's horizontal centre, is never a `.hz-slot` (the room has
 *   `pointer-events: none`), whenever that point is inside the window;
 * - at the host's centre, whenever that is inside the window, it is the host or something inside it.
 */
export function hitPointProblems(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const problems: string[] = [];
    const inside = (x: number, y: number) =>
      x >= 0 && y >= 0 && x < window.innerWidth && y < window.innerHeight;
    const slots = [...document.querySelectorAll<HTMLElement>('.hz-slot')];
    slots.forEach((slot, at) => {
      const box = slot.getBoundingClientRect();
      if (box.bottom <= 0 || box.top >= window.innerHeight) return;
      const host = slot.querySelector<HTMLElement>('.ik-host');
      if (!host?.checkVisibility({ contentVisibilityAuto: true })) return;
      const rect = host.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const name = `slot ${at + 1} (${host.getAttribute('data-ik')})`;
      if (inside(x, rect.top - 8)) {
        const above = document.elementFromPoint(x, rect.top - 8);
        if (above?.matches('.hz-slot')) {
          problems.push(`${name}: its room takes a click, 8px above the element`);
        }
      }
      const y = rect.top + rect.height / 2;
      if (inside(x, y)) {
        const centre = document.elementFromPoint(x, y);
        if (centre !== host && !(centre && host.contains(centre))) {
          problems.push(`${name}: a click at its centre doesn't reach the element`);
        }
      }
    });
    return problems;
  });
}
