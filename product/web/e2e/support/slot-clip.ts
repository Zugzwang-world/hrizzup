import type { Page } from '@playwright/test';
import sharp from 'sharp';
import { FRAME_SHEET } from '../../lib/identity/frame-sheet.ts';
import { MOTION_OFF_CSS } from './elements.ts';

/**
 * T24 (docs/design/pages-speed.md, section 6.4; elements.md, section 9, rule 5): nothing an element draws is cut by its page slot.
 * A slot draws later (`content-visibility: auto`), which also clips painting at the slot's box (its room included); an element
 * whose ink, shadows and glows included, reached past the room would lose it on a page. Each copy on an element's sandbox page is
 * put alone in a slot, drawn with the clip and without it, and the two pictures of the window are compared outside the slot.
 */

/** The window widths T24 reads at, with the height every one of them shares. */
export const CLIP_WIDTHS = [320, 412, 768, 1440] as const;
export const CLIP_HEIGHT = 900;

/** How much of 255 a pixel outside the slot may differ by (the final room measured at most 1; two is anti-aliasing's own noise). */
const MOST_ALLOWED = 2;

/**
 * What leaves only the copy under test painted, so nothing else on the sandbox's page can differ between the two pictures (a pixel of
 * a neighbouring copy's corner did, by 6 of 255, with both slots in the same places): the page and every other copy are
 * `visibility: hidden` (their boxes stay, so everything sits where it does), and the slot with the class `hz-target` is visible.
 * A host's own `all: initial` brings `visible` back to it, so the other copies' hosts and their insides are hidden by name.
 */
const ISOLATE_CSS = [
  'html{visibility:hidden!important}',
  '.hz-target{visibility:visible!important}',
  '.hz-slot:not(.hz-target) .ik-host,.hz-slot:not(.hz-target) .ik-host *{visibility:hidden!important}',
].join('\n');

/**
 * Makes each copy's host the only child of a `.hz-slot` and adds the frame's own sheet, with motion off, and the sheet that leaves
 * only the slot under test painted (`ISOLATE_CSS`): the host's wrapper `div`
 * is given the class when the host is its only child, and a new `div` goes around the host when it isn't (so a page's own DOM is
 * moved only when it has to be). Answers each copy's instance, in the page's order.
 */
export function putCopiesInSlots(page: Page): Promise<string[]> {
  return page.evaluate(
    ({ frameSheet, motionOff, isolate }) => {
      const style = document.createElement('style');
      style.textContent = `${frameSheet}\n${motionOff}\n${isolate}`;
      document.head.append(style);
      const instances: string[] = [];
      for (const host of document.querySelectorAll<HTMLElement>('.ik-host[data-ik-instance]')) {
        const parent = host.parentElement;
        if (parent && parent.localName === 'div' && parent.children.length === 1) {
          parent.classList.add('hz-slot');
        } else {
          const slot = document.createElement('div');
          slot.className = 'hz-slot';
          host.replaceWith(slot);
          slot.append(host);
        }
        instances.push(host.getAttribute('data-ik-instance') ?? '');
      }
      return instances;
    },
    { frameSheet: FRAME_SHEET, motionOff: MOTION_OFF_CSS, isolate: ISOLATE_CSS },
  );
}

/** Where the slot's top (or bottom) is put in the window: 2.5rem from the window's top (or bottom) edge. */
type Edge = 'top' | 'bottom';

const nextFrames = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );

/**
 * Scrolls so the slot's top is 2.5rem below the window's top (`top`), or its bottom 2.5rem above the window's bottom (`bottom`), and
 * answers the slot's box in the window, and whether its host is drawn (not skipped). A slot that has just come into the window is
 * drawn on the next frame, and its real height replaces its placeholder's, so the place is found twice, a frame apart: the second
 * time with the slot as it is.
 */
async function place(page: Page, instance: string, edge: Edge) {
  const scroll = () =>
    page.evaluate(
      ({ instance, edge }) => {
        const host = document.querySelector<HTMLElement>(
          `.ik-host[data-ik-instance="${instance}"]`,
        ) as HTMLElement;
        const slot = host.closest<HTMLElement>('.hz-slot') as HTMLElement;
        const gap = 2.5 * Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
        const box = slot.getBoundingClientRect();
        window.scrollBy(0, edge === 'top' ? box.top - gap : box.bottom + gap - window.innerHeight);
        const placed = slot.getBoundingClientRect();
        return {
          left: placed.left,
          top: placed.top,
          right: placed.right,
          bottom: placed.bottom,
          height: placed.height,
          window: window.innerHeight,
          gap,
          drawn: host.checkVisibility({ contentVisibilityAuto: true }),
        };
      },
      { instance, edge },
    );
  await scroll();
  await nextFrames(page);
  const placed = await scroll();
  await nextFrames(page);
  return { ...placed, drawn: await drawnNow(page, instance) };
}

/** Whether the copy's host is drawn now, not skipped by its slot's `content-visibility: auto`. */
const drawnNow = (page: Page, instance: string) =>
  page.evaluate(
    (instance) =>
      document
        .querySelector<HTMLElement>(`.ik-host[data-ik-instance="${instance}"]`)
        ?.checkVisibility({ contentVisibilityAuto: true }) ?? false,
    instance,
  );

/** Marks the copy's slot as the one under test (`hz-target`), and no other. */
const target = (page: Page, instance: string) =>
  page.evaluate((instance) => {
    for (const slot of document.querySelectorAll('.hz-slot')) {
      const mine = slot.querySelector(`.ik-host[data-ik-instance="${instance}"]`) !== null;
      slot.classList.toggle('hz-target', mine);
    }
  }, instance);

/**
 * A picture of the window once the page has stopped changing: the first picture right after a scroll or a change can still catch a
 * paint settling (a pixel or two, a few levels off), so pictures are taken, two frames apart, until two in a row are the same, at
 * most 20 times; the last is used if the page never holds still, which a pixel's worth of noise survives (`MOST_ALLOWED`).
 */
async function settledPicture(page: Page): Promise<Buffer> {
  let last = await page.screenshot();
  for (let tries = 0; tries < 20; tries++) {
    await nextFrames(page);
    const next = await page.screenshot();
    if (next.equals(last)) return next;
    last = next;
  }
  return last;
}

/** The slot's own `content-visibility`, forced to `visible` (no clip), or put back as the sheet has it. */
const clip = (page: Page, instance: string, on: boolean) =>
  page.evaluate(
    ({ instance, on }) => {
      const slot = document
        .querySelector(`.ik-host[data-ik-instance="${instance}"]`)
        ?.closest<HTMLElement>('.hz-slot');
      if (!slot) throw new Error(`no slot for the ${instance} copy`);
      if (on) slot.style.removeProperty('content-visibility');
      else slot.style.setProperty('content-visibility', 'visible', 'important');
    },
    { instance, on },
  );

/**
 * The pixels the two pictures differ by outside `box` (rounded outward by a pixel): how many differ by more than `MOST_ALLOWED`
 * of 255 in any channel, the most any differs by, and where (the corners of the smallest rectangle holding them).
 */
async function outsideDifferences(
  clipped: Buffer,
  free: Buffer,
  box: { left: number; top: number; right: number; bottom: number },
) {
  const [a, b] = await Promise.all(
    [clipped, free].map((picture) =>
      sharp(picture).removeAlpha().raw().toBuffer({ resolveWithObject: true }),
    ),
  );
  if (!a || !b || a.info.width !== b.info.width || a.info.height !== b.info.height) {
    throw new Error('the two pictures of the window are not the same size');
  }
  const { width, height, channels } = a.info;
  const left = Math.floor(box.left) - 1;
  const right = Math.ceil(box.right) + 1;
  const top = Math.floor(box.top) - 1;
  const bottom = Math.ceil(box.bottom) + 1;
  let count = 0;
  let most = 0;
  let x0 = width;
  let y0 = height;
  let x1 = -1;
  let y1 = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (x >= left && x < right && y >= top && y < bottom) continue;
      const at = (y * width + x) * channels;
      let worst = 0;
      for (let channel = 0; channel < channels; channel++) {
        worst = Math.max(
          worst,
          Math.abs((a.data[at + channel] ?? 0) - (b.data[at + channel] ?? 0)),
        );
      }
      if (worst > MOST_ALLOWED) {
        count++;
        most = Math.max(most, worst);
        x0 = Math.min(x0, x);
        y0 = Math.min(y0, y);
        x1 = Math.max(x1, x);
        y1 = Math.max(y1, y);
      }
    }
  }
  return { count, most, x0, y0, x1, y1 };
}

/**
 * What the window has at a point, for a report: the element's tag, id and class (a shadow tree's host stands for what is inside it),
 * or "nothing" when the page has none there. A failure that names what draws where the pictures differ says whether it is the
 * element under test, the page's own or something that came with the page.
 */
const elementAt = (page: Page, point: { x: number; y: number }) =>
  page.evaluate(({ x, y }) => {
    const element = document.elementFromPoint(x, y);
    if (!element) return 'nothing';
    const id = element.id ? `#${element.id}` : '';
    const classes = (element.getAttribute('class') ?? '').trim().split(/\s+/).filter(Boolean);
    return `<${element.localName}${id}${classes.map((name) => `.${name}`).join('')}>`;
  }, point);

/** The middle of the smallest rectangle holding the differing pixels. */
const centreOf = (found: { x0: number; y0: number; x1: number; y1: number }) => ({
  x: Math.round((found.x0 + found.x1) / 2),
  y: Math.round((found.y0 + found.y1) / 2),
});

/**
 * A line for each place the slot's clip cuts what the copy draws, at the window's current width: the copy's slot is placed with its top
 * 2.5rem below the window's top, and, when it is taller than the window less 5rem, with its bottom 2.5rem above the window's bottom
 * too. At each place the window is pictured as the page draws it (the slot clips), then with the clip off (`content-visibility:
 * visible`), and any pixel outside the slot's box that differs by more than 2 of 255 in any channel is a failure.
 */
export async function clipProblems(page: Page, instance: string, where: string): Promise<string[]> {
  const problems: string[] = [];
  await target(page, instance);
  const atTop = await place(page, instance, 'top');
  for (const edge of ['top', 'bottom'] as const) {
    if (edge === 'bottom' && atTop.height <= atTop.window - 2 * atTop.gap) continue;
    const placed = edge === 'top' ? atTop : await place(page, instance, 'bottom');
    const at = `${where}, ${instance} copy, slot's ${edge} 2.5rem ${edge === 'top' ? 'below' : 'above'} the window's ${edge}`;
    if (!placed.drawn) {
      problems.push(
        `${at}: the slot is skipped while it is in the window, so nothing was compared`,
      );
      continue;
    }
    const clipped = await settledPicture(page);
    await clip(page, instance, false);
    let found: Awaited<ReturnType<typeof outsideDifferences>>;
    let withoutClip = '';
    try {
      const free = await settledPicture(page);
      found = await outsideDifferences(clipped, free, placed);
      // While the clip is off, what draws the extra pixels can be found: with it on, the slot would hide it from this read as well.
      if (found.count > 0) withoutClip = await elementAt(page, centreOf(found));
    } finally {
      await clip(page, instance, true);
    }
    if (found.count > 0) {
      const centre = centreOf(found);
      problems.push(
        `${at}: the slot's clip cuts what the element draws: ${found.count} pixels outside the slot differ, by up to ${found.most} of 255, ` +
          `within (${found.x0}, ${found.y0}) to (${found.x1}, ${found.y1}) of a window ${placed.window} tall; ` +
          `the slot is (${Math.round(placed.left)}, ${Math.round(placed.top)}) to (${Math.round(placed.right)}, ${Math.round(placed.bottom)}); ` +
          `at the centre of the differing region, (${centre.x}, ${centre.y}), the page has ${withoutClip} with the clip off and ${await elementAt(page, centre)} with it on`,
      );
    }
  }
  return problems;
}
