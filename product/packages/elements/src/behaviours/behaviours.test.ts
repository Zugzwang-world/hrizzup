// @vitest-environment happy-dom
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { listCopies } from '../../scripts/copies.ts';
import { defaultSettings } from '../contract/samples.ts';
import type { Json } from '../contract/types.ts';
import { allRecords, versionKey } from '../records/index.ts';
import { viewMarkup } from '../views/draw.ts';
import { loaders } from './index.ts';
import type { Mount } from './types.ts';

/**
 * T31 (design, section 16): the behaviours match the records and the kit's scripts; none holds anything
 * section 12 forbids; and mounted in a DOM, each puts the server's markup back exactly, mounts the same after a
 * remount, leaves nothing running and keeps two copies apart.
 */

const BEHAVIOURS = dirname(fileURLToPath(import.meta.url));
const copies = listCopies();

function filesUnder(folder: string): string[] {
  return readdirSync(folder).flatMap((name) => {
    const path = join(folder, name);
    return statSync(path).isDirectory() ? filesUnder(path) : [path];
  });
}

/** A behaviour's file: `<category>/<slug>/v<N>.ts`, not the loaders, the types or a test. */
const behaviourFiles = filesUnder(BEHAVIOURS).filter((path) =>
  /\/[a-z-]+\/[a-z-]+\/v\d+\.ts$/.test(path),
);

const withBehaviour = allRecords.filter((record) => record.behaviour !== false);
const keyOf = (record: { key: string; version: number }) => versionKey(record.key, record.version);

describe('the behaviours', () => {
  it('are exactly the records that have one, and the copies that have a script.js', () => {
    expect(Object.keys(loaders).sort()).toEqual(withBehaviour.map(keyOf).sort());
    const scripted = copies
      .filter((copy) => 'script.js' in copy.files)
      .map((copy) => versionKey(copy.key, copy.version));
    expect(Object.keys(loaders).sort()).toEqual(scripted.sort());
    expect(behaviourFiles.map((path) => relative(BEHAVIOURS, path)).sort()).toEqual([
      'content/blog-post-list/v1.ts',
      'widgets/moon-phase/v1.ts',
    ]);
  });

  /** Section 12: what a behaviour never does. */
  const FORBIDDEN: readonly [string, RegExp][] = [
    [
      'a read of the whole document',
      /document\.(querySelector|querySelectorAll|getElementById|getElementsBy[A-Za-z]+|body|documentElement|head|forms|links|images|all|scripts)\b/,
    ],
    ['getElementById', /getElementById/],
    ['innerHTML', /innerHTML/],
    ['outerHTML', /outerHTML/],
    ['insertAdjacentHTML', /insertAdjacentHTML/],
    ['document.write', /document\.write/],
    ['eval', /\beval\s*\(/],
    ['Function', /\bnew\s+Function\b|\bFunction\s*\(/],
    ['a timer given a string', /\bset(Timeout|Interval)\s*\(\s*['"`]/],
    ['fetch', /\bfetch\s*\(/],
    ['XMLHttpRequest', /XMLHttpRequest/],
    ['WebSocket', /WebSocket/],
    ['EventSource', /EventSource/],
    ['sendBeacon', /sendBeacon/],
    ['postMessage', /postMessage/],
    ['window.open', /window\.open/],
    ['location', /\blocation\b/],
    ['document.cookie', /document\.cookie/],
    ['import()', /\bimport\s*\(/],
    ['an on property', /\.\s*on[a-z]+\s*=[^=]/],
    [
      'a href, src, action, formaction, xlink:href or style attribute',
      /setAttribute(NS)?\s*\([^)]*['"`](href|src|action|formaction|xlink:href|style)['"`]/i,
    ],
    [
      'an assignment to href, src, action or style',
      /\.\s*(href|src|action|formAction|style)\s*=[^=]/,
    ],
  ];

  /** A file's text without its comments, and with the contents of strings left in (setAttribute's names matter). */
  const uncommented = (text: string) =>
    text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');

  for (const path of behaviourFiles) {
    describe(relative(BEHAVIOURS, path), () => {
      const text = readFileSync(path, 'utf8');
      const read = uncommented(text);
      for (const [what, pattern] of FORBIDDEN) {
        it(`holds no ${what}`, () => {
          expect(pattern.test(read)).toBe(false);
        });
      }
      it('imports nothing but types', () => {
        const imports = [...read.matchAll(/^(?:import|export)\s[^;]*?from\s*'([^']+)'/gm)];
        expect(imports.length).toBeGreaterThan(0);
        for (const match of read.matchAll(/^import\s+(?!type\s)[^;]*?from\s*'([^']+)'/gm)) {
          expect.fail(`a value import of ${match[1]}`);
        }
      });
    });
  }

  it('the scan finds each forbidden thing in a behaviour that has it', () => {
    const samples: Record<string, string> = {
      'a read of the whole document': "document.querySelectorAll('.x')",
      getElementById: 'x.getElementById("a")',
      innerHTML: 'el.innerHTML = a',
      outerHTML: 'el.outerHTML',
      insertAdjacentHTML: 'el.insertAdjacentHTML("a", b)',
      'document.write': 'document.write(a)',
      eval: 'eval(a)',
      Function: 'new Function(a)',
      'a timer given a string': 'setTimeout("a()", 1)',
      fetch: 'fetch(a)',
      XMLHttpRequest: 'new XMLHttpRequest()',
      WebSocket: 'new WebSocket(a)',
      EventSource: 'new EventSource(a)',
      sendBeacon: 'navigator.sendBeacon(a)',
      postMessage: 'w.postMessage(a)',
      'window.open': 'window.open(a)',
      location: 'location.href',
      'document.cookie': 'document.cookie',
      'import()': 'import("./a")',
      'an on property': 'el.onclick = a',
      'a href, src, action, formaction, xlink:href or style attribute':
        "el.setAttribute('href', a)",
      'an assignment to href, src, action or style': 'el.href = a',
    };
    for (const [what, pattern] of FORBIDDEN) {
      expect(pattern.test(samples[what] as string), what).toBe(true);
    }
  });
});

// ---- Mounted in a DOM ------------------------------------------------------------------------------

type Subject = { key: string; config: { [slot: string]: Json } };

const subjects: Subject[] = withBehaviour.map((record) => {
  const slots = defaultSettings(record).slots as { [slot: string]: Json };
  const config: { [slot: string]: Json } = {};
  if (record.behaviour)
    for (const name of record.behaviour.config) config[name] = slots[name] as Json;
  return { key: keyOf(record), config };
});

/** What a root is: its markup, and every form control's value and checked state, which never show in markup. */
function snapshot(root: Element): string {
  const controls = [...root.querySelectorAll('input, select, textarea')].map((control) => {
    const field = control as HTMLInputElement;
    return `${field.value}|${field.checked}`;
  });
  return `${root.outerHTML}\n${controls.join('\n')}`;
}

/** The server's markup for a version, put on the page, with a host around it as `BehaviourHost` draws it. */
function place(key: string, instance: string): HTMLElement {
  const record = allRecords.find((candidate) => keyOf(candidate) === key);
  if (!record) throw new Error(key);
  const host = document.createElement('div');
  host.className = 'ik-host';
  // The real server's markup: React's own string renderer, with the separators it writes between texts.
  host.innerHTML = viewMarkup(key, defaultSettings(record).slots, { instance, hydratable: true });
  document.body.append(host);
  return host.firstElementChild as HTMLElement;
}

async function mountOf(key: string): Promise<Mount> {
  const loader = loaders[key];
  if (!loader) throw new Error(key);
  return (await loader()).mount;
}

describe('a mounted behaviour', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date(2026, 11, 20, 12, 0) });
    document.body.innerHTML = '';
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  for (const { key, config } of subjects) {
    describe(key, () => {
      it('puts the server’s markup back exactly when it is cleaned up', async () => {
        const mount = await mountOf(key);
        const root = place(key, 'one');
        const before = snapshot(root);
        const cleanup = mount(root, { instance: 'one', config });
        expect(snapshot(root), 'it did something').not.toBe(before);
        cleanup();
        expect(snapshot(root)).toBe(before);
        cleanup(); // twice is harmless
        expect(snapshot(root)).toBe(before);
      });

      it('mounts the same after a remount as after one mount', async () => {
        const mount = await mountOf(key);
        const once = place(key, 'one');
        mount(once, { instance: 'one', config });
        const expected = snapshot(once);
        const again = place(key, 'one');
        const cleanup = mount(again, { instance: 'one', config });
        cleanup();
        mount(again, { instance: 'one', config });
        expect(snapshot(again).replace(/ik-moon-phase-clip--one/g, 'X')).toBe(
          expected.replace(/ik-moon-phase-clip--one/g, 'X'),
        );
      });

      it('leaves no timer running after cleanup', async () => {
        const mount = await mountOf(key);
        const root = place(key, 'one');
        mount(root, { instance: 'one', config })();
        expect(vi.getTimerCount()).toBe(0);
      });

      it('leaves its listeners off after cleanup', async () => {
        const mount = await mountOf(key);
        const root = place(key, 'one');
        const before = snapshot(root);
        mount(root, { instance: 'one', config })();
        for (const control of root.querySelectorAll('button, input')) {
          (control as HTMLElement).click();
          control.dispatchEvent(new Event('change'));
        }
        expect(snapshot(root)).toBe(before);
      });

      it('changes nothing outside its own root, and two roots don’t affect each other', async () => {
        const mount = await mountOf(key);
        const first = place(key, 'first');
        const second = place(key, 'second');
        // The page as it is with the first root taken out: the head, and the second copy.
        const outside = () => {
          const copy = document.body.cloneNode(true) as HTMLElement;
          (copy.firstElementChild as HTMLElement).replaceChildren();
          return `${document.head.outerHTML}${copy.outerHTML}`;
        };
        const before = outside();
        const secondBefore = snapshot(second);
        const stop = mount(first, { instance: 'first', config });
        expect(outside() === before, 'the page outside the first root').toBe(true);
        expect(snapshot(second) === secondBefore, 'the second copy').toBe(true);
        stop();
        expect(outside() === before, 'the page outside the first root, after cleanup').toBe(true);
      });
    });
  }

  it('the moon draws its shape once, with its ids made of the instance', async () => {
    const mount = await mountOf('widgets/moon-phase@1');
    const config = subjects.find((s) => s.key === 'widgets/moon-phase@1')?.config as {
      [slot: string]: Json;
    };
    const a = place('widgets/moon-phase@1', 'a');
    const b = place('widgets/moon-phase@1', 'b');
    const stopA = mount(a, { instance: 'a', config });
    mount(b, { instance: 'b', config });
    expect(a.querySelectorAll('clipPath')).toHaveLength(1);
    expect(a.querySelector('clipPath')?.id).toBe('ik-moon-phase-clip--a');
    expect(b.querySelector('clipPath')?.id).toBe('ik-moon-phase-clip--b');
    for (const group of a.querySelectorAll('.ik-moon-phase__craters')) {
      expect(group.querySelectorAll('circle')).toHaveLength(7);
    }
    expect(a.querySelector('.ik-moon-phase__craters--lit')?.getAttribute('clip-path')).toBe(
      'url(#ik-moon-phase-clip--a)',
    );
    // A date in the first copy changes only its own name.
    const input = a.querySelector('input') as HTMLInputElement;
    const nameB = b.querySelector('.ik-moon-phase__name')?.textContent;
    input.value = '2000-01-21';
    input.dispatchEvent(new Event('change'));
    expect(a.querySelector('.ik-moon-phase__name')?.textContent).toBe('Full moon');
    expect(b.querySelector('.ik-moon-phase__name')?.textContent).toBe(nameB);
    expect(a.querySelector('.ik-moon-phase__facts')?.textContent).toContain('Howl-ready.');
    // "tonight" puts today back.
    (a.querySelector('button') as HTMLButtonElement).click();
    expect(input.value).toBe('2026-12-20');
    stopA();
    expect(a.querySelectorAll('clipPath')).toHaveLength(0);
    expect(b.querySelectorAll('clipPath')).toHaveLength(1);
  });

  it('the blog filters only its own copy', async () => {
    const mount = await mountOf('content/blog-post-list@1');
    const first = place('content/blog-post-list@1', 'first');
    const second = place('content/blog-post-list@1', 'second');
    mount(first, { instance: 'first', config: {} });
    mount(second, { instance: 'second', config: {} });
    const shown = (root: Element) =>
      [...root.querySelectorAll('.ik-blog-post-list__post')].filter(
        (post) => !(post as HTMLElement).hidden,
      ).length;
    expect(shown(first)).toBe(5);
    expect(first.querySelector('.ik-blog-post-list__count')?.textContent).toBe('5 of 5 posts');
    (first.querySelector('[data-tag="diy"]') as HTMLButtonElement).click();
    expect(shown(first)).toBe(2);
    expect(shown(second)).toBe(5);
    expect(first.querySelector('.ik-blog-post-list__count')?.textContent).toBe(
      '2 of 5 posts tagged #diy',
    );
    expect(first.querySelector('[data-tag="diy"]')?.getAttribute('aria-pressed')).toBe('true');
    expect(first.querySelector('[data-tag="all"]')?.getAttribute('aria-pressed')).toBe('false');
    expect(second.querySelector('[data-tag="all"]')?.getAttribute('aria-pressed')).toBe('true');
  });

  it('a behaviour given a root that isn’t its element’s fails, and leaves the root as it was', async () => {
    const mount = await mountOf('widgets/moon-phase@1');
    const config = subjects.find((s) => s.key === 'widgets/moon-phase@1')?.config as {
      [slot: string]: Json;
    };
    const stranger = document.createElement('section');
    stranger.innerHTML =
      '<svg class="ik-moon-phase__svg"><path class="ik-moon-phase__lit" d="x"/></svg>';
    const before = stranger.outerHTML;
    expect(() => mount(stranger, { instance: 'x', config })).toThrow();
    expect(stranger.outerHTML).toBe(before);
    expect(() =>
      mount(place('widgets/moon-phase@1', 'y'), { instance: 'y', config: {} }),
    ).toThrow();
  });
});
