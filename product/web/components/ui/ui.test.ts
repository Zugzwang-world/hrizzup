import { readFileSync } from 'node:fs';
import { type Hex, type TextPair, unreadable } from '@hrizzup/core';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import { Button, IconButton } from './button.tsx';
import { Field } from './field.tsx';
import { Icon, iconNames } from './icons.tsx';
import { Qr, qrPath } from './qr.tsx';
import { closeToast, toast, toastStore } from './toast.ts';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');

/** The values as globals.css writes them, so the check reads what the screens read. */
const css = read('../../app/globals.css');
const workshop = css.slice(css.indexOf('--floor: #'));
function value(name: string): Hex {
  const found = new RegExp(`--${name}: (#[0-9a-f]{6});`).exec(workshop)?.[1];
  if (!found) throw new Error(`globals.css has no --${name}`);
  return found as Hex;
}

describe("the colours of Hrizzup's own screens", () => {
  const grounds = ['floor', 'bench', 'tray'];
  const words = ['ink', 'soft', 'faint', 'stop', 'good', 'new'];

  it('can be read on every ground they lie on', () => {
    const pairs: TextPair[] = grounds.flatMap((on) =>
      words.map((text) => ({ name: `${text} on ${on}`, text: value(text), on: value(on) })),
    );
    pairs.push({ name: 'the main button', text: value('floor'), on: value('paper') });
    expect(unreadable(pairs)).toEqual([]);
  });

  it('can fail: the outline of a field is no colour for words', () => {
    expect(
      unreadable([{ name: 'edge on tray', text: value('edge'), on: value('tray') }]),
    ).toHaveLength(1);
  });

  it('are used by name: a part writes no colour of its own but pure black, pure white and what is printed on paper', () => {
    const own = read('./ui.module.css').match(/#[0-9a-f]{3,8}\b/gi) ?? [];
    expect([...new Set(own)].sort()).toEqual(['#000000', '#55524a', '#ffffff']);
  });
});

describe('Button', () => {
  it('keeps its word and its place in the keyboard order while it waits, and does nothing twice', () => {
    const html = renderToStaticMarkup(Button({ wait: true, children: 'Going live' }));
    expect(html).toContain('Going live');
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain('aria-disabled="true"');
    expect(html).not.toContain(' disabled');
  });

  it('is a plain button unless it says otherwise, so it never sends a form by accident', () => {
    expect(renderToStaticMarkup(Button({ children: 'Undo' }))).toContain('type="button"');
  });

  it('is a link when it leads somewhere', () => {
    const html = renderToStaticMarkup(Button({ href: 'https://example.com/a', children: 'Open' }));
    expect(html).toMatch(/^<a href="https:\/\/example\.com\/a"/);
  });

  it('says what an icon alone means, and that something is new', () => {
    const icon = createElement(Icon, { name: 'undo' });
    expect(renderToStaticMarkup(createElement(IconButton, { label: 'Undo', icon }))).toContain(
      'aria-label="Undo"',
    );
    expect(
      renderToStaticMarkup(createElement(IconButton, { label: 'Ideas', icon, mark: '1 new' })),
    ).toContain('aria-label="Ideas, 1 new"');
  });
});

describe('Field', () => {
  it('ties the question and what is wrong to the field', () => {
    const html = renderToStaticMarkup(
      createElement(Field, { id: 'a', label: 'Your address', help: 'free', wrong: 'taken' }),
    );
    expect(html).toMatch(/<label for="a"[^>]*>Your address<\/label>/);
    expect(html).toContain('aria-describedby="a-under"');
    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain('taken');
    expect(html).not.toContain('free');
  });
});

describe('the icons', () => {
  it('are hidden from screen readers: the word beside them speaks', () => {
    expect(iconNames.length).toBeGreaterThan(30);
    for (const name of iconNames) {
      expect(renderToStaticMarkup(createElement(Icon, { name }))).toContain('aria-hidden="true"');
    }
  });
});

describe('Qr', () => {
  it('draws the three corners scanners look for, with four empty squares round the code', () => {
    const { size, path } = qrPath('https://hrizzup.com/link/abcdefghijklmnopqrstuv');
    expect((size - 8 - 17) % 4).toBe(0);
    const far = size - 4 - 7;
    for (const start of [`M4 4h7`, `M${far} 4h7`, `M4 ${far}h7`]) expect(path).toContain(start);
  });

  it('takes letters of any script', () => {
    expect(qrPath('https://hrizzup.com/naïve').path).not.toBe(
      qrPath('https://hrizzup.com/naive').path,
    );
  });

  it('says where it leads', () => {
    const html = renderToStaticMarkup(
      createElement(Qr, { value: 'https://a.example', label: 'Mali' }),
    );
    expect(html).toContain('aria-label="Mali"');
  });
});

describe('toast', () => {
  afterEach(() => closeToast());

  it('shows one at a time: a new one takes the place of the last', () => {
    toast({ says: 'one' });
    toast({ says: 'two' });
    expect(toastStore.now()?.says).toBe('two');
  });

  it('is closed by its own number only, so an old timer never closes a new one', () => {
    toast({ says: 'one' });
    const first = toastStore.now()?.n;
    toast({ says: 'two' });
    closeToast(first);
    expect(toastStore.now()?.says).toBe('two');
  });
});
