import type { Json } from '../../../contract/types.ts';
import type { Mount } from '../../types.ts';

/**
 * `widgets/moon-phase` version 1's behaviour: the kit's script (kit/widgets/moon-phase/v1/script.js) adapted to
 * `mount(root, context) => cleanup` (design, section 12). The kit's maths, names and SVG building, for this one
 * root only; the eight jokes come from `config.jokes` in phase order, the hemisphere from the root's own
 * `data-ik-hemisphere`. It reads and changes only what is inside `root`, takes every listener's `AbortSignal`,
 * and its cleanup removes the `clipPath` and the craters it added and puts back the `d`, the `clip-path`, the
 * `aria-label`, the two texts and the date input's value, so the root is exactly the server's markup again.
 * Nothing here moves, so reduced motion has nothing to stop.
 */

const SYNODIC = 29.530588853;
const NEW_MOON = Date.UTC(2000, 0, 6, 18, 14); // a known new moon
const DAY = 86400000;
const NS = 'http://www.w3.org/2000/svg';
const NAMES = [
  'New moon',
  'Waxing crescent',
  'First quarter',
  'Waxing gibbous',
  'Full moon',
  'Waning gibbous',
  'Last quarter',
  'Waning crescent',
] as const;
/** The jokes' slot names, in phase order. */
const JOKES = [
  'new_moon',
  'waxing_crescent',
  'first_quarter',
  'waxing_gibbous',
  'full_moon',
  'waning_gibbous',
  'last_quarter',
  'waning_crescent',
] as const;
/** Craters: x, y and radius; the same spots on the dim copy and on the lit copy (clipped to the lit shape). */
const SPOTS = [
  [48, 46, 7],
  [72, 54, 5],
  [58, 76, 8],
  [78, 78, 4],
  [42, 68, 4],
  [66, 36, 3.5],
  [84, 62, 3],
] as const;

const phaseOf = (date: Date) => {
  const age = ((((date.getTime() - NEW_MOON) / DAY) % SYNODIC) + SYNODIC) % SYNODIC;
  return { age, p: age / SYNODIC };
};
const fmt = (date: Date) => date.toLocaleDateString([], { month: 'short', day: 'numeric' });

/** The eight jokes out of the config, or an error: a behaviour is given only what its record's slots hold. */
function jokesOf(config: { readonly [slot: string]: Json }): string[] {
  const jokes = config.jokes;
  if (typeof jokes !== 'object' || jokes === null || Array.isArray(jokes)) {
    throw new Error('the jokes are missing');
  }
  return JOKES.map((name) => {
    const joke = (jokes as { readonly [name: string]: Json })[name];
    if (typeof joke !== 'string') throw new Error('a joke is missing');
    return joke;
  });
}

export const mount: Mount = (root, { instance, config }) => {
  const controller = new AbortController();
  const { signal } = controller;
  /** What to put back, run last to first. */
  const undo: (() => void)[] = [];
  const cleanup = () => {
    controller.abort();
    for (const step of undo.splice(0).reverse()) step();
  };

  /** Remembers an element's children (the very nodes) and puts them back as they were. */
  const keepChildren = (element: Element) => {
    const nodes = [...element.childNodes];
    undo.push(() => element.replaceChildren(...nodes));
  };
  /** Remembers an attribute and puts it back, or removes it if it wasn't there. */
  const keepAttribute = (element: Element, name: string) => {
    const was = element.getAttribute(name);
    undo.push(() => {
      if (was === null) element.removeAttribute(name);
      else element.setAttribute(name, was);
    });
  };

  try {
    const jokes = jokesOf(config);
    const svg = root.querySelector<SVGSVGElement>('.ik-moon-phase__svg');
    const lit = root.querySelector<SVGPathElement>('.ik-moon-phase__lit');
    const nameEl = root.querySelector<HTMLElement>('.ik-moon-phase__name');
    const facts = root.querySelector<HTMLElement>('.ik-moon-phase__facts');
    const input = root.querySelector<HTMLInputElement>('.ik-moon-phase__date');
    const reset = root.querySelector<HTMLButtonElement>('.ik-moon-phase__reset');
    const litCraters = root.querySelector<SVGGElement>('.ik-moon-phase__craters--lit');
    if (!svg || !lit || !nameEl || !facts || !litCraters)
      throw new Error('the markup is not the element’s');
    const south = root.dataset.ikHemisphere === 'south';

    keepAttribute(svg, 'aria-label');
    keepAttribute(lit, 'd');
    keepAttribute(litCraters, 'clip-path');
    keepChildren(nameEl);
    keepChildren(facts);
    if (input) {
      const value = input.value;
      undo.push(() => {
        input.value = value;
      });
    }

    const clipId = `ik-moon-phase-clip--${instance}`;
    const defs = document.createElementNS(NS, 'clipPath');
    defs.setAttribute('id', clipId);
    const clipPath = document.createElementNS(NS, 'path');
    defs.appendChild(clipPath);
    svg.insertBefore(defs, svg.firstChild);
    undo.push(() => defs.remove());
    for (const group of root.querySelectorAll('.ik-moon-phase__craters')) {
      for (const [x, y, r] of SPOTS) {
        const crater = document.createElementNS(NS, 'circle');
        crater.setAttribute('cx', String(x));
        crater.setAttribute('cy', String(y));
        crater.setAttribute('r', String(r));
        group.appendChild(crater);
        undo.push(() => crater.remove());
      }
    }
    litCraters.setAttribute('clip-path', `url(#${clipId})`);

    const shape = (p: number) => {
      const R = 44;
      const k = Math.cos(p * 2 * Math.PI);
      const rx = (R * Math.abs(k)).toFixed(2);
      let waxing = p < 0.5;
      if (south) waxing = !waxing;
      const cx = 60;
      const top = `${cx} ${60 - R}`;
      const bot = `${cx} ${60 + R}`;
      const crescent = k > 0;
      return waxing
        ? `M${top} A${R} ${R} 0 0 1 ${bot} A${rx} ${R} 0 0 ${crescent ? 0 : 1} ${top}Z`
        : `M${top} A${R} ${R} 0 0 0 ${bot} A${rx} ${R} 0 0 ${crescent ? 1 : 0} ${top}Z`;
    };

    const show = (date: Date) => {
      const { age, p } = phaseOf(date);
      const d = shape(p);
      lit.setAttribute('d', d);
      clipPath.setAttribute('d', d);
      const pct = Math.round(((1 - Math.cos(p * 2 * Math.PI)) / 2) * 100);
      const idx = Math.floor(((p + 1 / 16) % 1) * 8);
      const toFull = ((((0.5 - p) % 1) + 1) % 1) * SYNODIC;
      const toNew = ((1 - p) % 1) * SYNODIC;
      nameEl.textContent = NAMES[idx] ?? '';
      facts.textContent = `${pct}% lit \u00b7 ${age.toFixed(1)} days old \u00b7 next full ${fmt(new Date(date.getTime() + toFull * DAY))} \u00b7 next new ${fmt(new Date(date.getTime() + toNew * DAY))}. ${jokes[idx] ?? ''}`;
      svg.setAttribute('aria-label', `Moon: ${NAMES[idx]}, ${pct} percent lit`);
    };

    const today = () => {
      const now = new Date();
      if (input) {
        input.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      }
      show(now);
    };
    if (input) {
      input.addEventListener(
        'change',
        () => {
          const parts = input.value.split('-').map(Number);
          const [year, month, day] = parts;
          if (
            parts.length === 3 &&
            !parts.some(Number.isNaN) &&
            year !== undefined &&
            month !== undefined &&
            day !== undefined
          ) {
            show(new Date(year, month - 1, day, 21, 0));
          }
        },
        { signal },
      );
    }
    if (reset) reset.addEventListener('click', today, { signal });
    today();
  } catch (error) {
    cleanup();
    throw error;
  }
  return cleanup;
};
