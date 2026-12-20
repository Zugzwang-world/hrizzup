import { describe, expect, it } from 'vitest';
import { differences, drawsNothing, mustShowFocusVisible, type NodeStyles } from './elements.ts';

/**
 * T35's comparison (docs/design/elements.md, section 16): a `::before` or `::after` is compared only when it draws a box
 * on at least one side. Made-up reads here; no browser is involved.
 */

const node = (tag: string, styles: { [property: string]: string }): NodeStyles => ({
  label: `${tag} (node 1)`,
  tag,
  styles,
  box: null,
});

describe('a pseudo-element that draws nothing', () => {
  it('is not compared: WebKit gives the kit "inline" and ours "block" for the same nothing', () => {
    const kit = [node('ul::after', { content: 'none', display: 'inline', color: 'red' })];
    const ours = [node('ul::after', { content: 'none', display: 'block', color: 'blue' })];
    expect(differences(kit, ours)).toEqual([]);
  });

  it('may say "none" on one side and "normal" on the other', () => {
    const kit = [node('li::before', { content: 'normal', display: 'inline' })];
    const ours = [node('li::before', { content: 'none', display: 'block' })];
    expect(differences(kit, ours)).toEqual([]);
  });

  it('counts an empty read as nothing, and every other value as a box', () => {
    expect(drawsNothing(node('a::before', { content: '' }))).toBe(true);
    expect(drawsNothing(node('a::before', { content: 'none' }))).toBe(true);
    expect(drawsNothing(node('a::before', { content: 'normal' }))).toBe(true);
    expect(drawsNothing(node('a::before', { content: '""' }))).toBe(false);
    expect(drawsNothing(node('a::after', { content: '"→"' }))).toBe(false);
    expect(drawsNothing(node('a::after', { content: 'counter(item)' }))).toBe(false);
    expect(drawsNothing(node('a::after', { content: 'open-quote' }))).toBe(false);
  });

  it('is still held to the same count and the same tag at its place', () => {
    const [before, after] = [
      node('ul::before', { content: 'none' }),
      node('ul::after', { content: 'none' }),
    ];
    expect(differences([before], [before, after])).toEqual(['the kit draws 1 nodes and we draw 2']);
    expect(differences([before], [after])).toEqual([
      'node 0: the kit has ul::before and we have ul::after',
    ]);
  });
});

describe('a pseudo-element that draws a box', () => {
  it('is compared on every value, as strictly as an element', () => {
    const kit = [node('ul::after', { content: '""', display: 'block', color: 'red' })];
    const ours = [node('ul::after', { content: '""', display: 'inline', color: 'blue' })];
    expect(differences(kit, ours)).toEqual([
      'ul::after (node 1) color: the kit "red", ours "blue"',
      'ul::after (node 1) display: the kit "block", ours "inline"',
    ]);
  });

  it('is a difference when only the kit draws one', () => {
    const kit = [node('ul::before', { content: '"•"', display: 'inline' })];
    const ours = [node('ul::before', { content: 'none', display: 'inline' })];
    expect(differences(kit, ours)).toEqual([
      'ul::before (node 1): only the kit draws a box (content: the kit "\\"•\\"", ours "none")',
    ]);
  });

  it('is a difference when only we draw one, and nothing else of it is compared', () => {
    const kit = [node('ul::after', { content: 'normal', display: 'inline', color: 'red' })];
    const ours = [node('ul::after', { content: '""', display: 'block', color: 'blue' })];
    expect(differences(kit, ours)).toEqual([
      'ul::after (node 1): only we draw a box (content: the kit "normal", ours "\\"\\"")',
    ]);
  });

  it('is compared when its content was not read, so a missing value never loosens the check', () => {
    const kit = [node('ul::after', { display: 'inline' })];
    const ours = [node('ul::after', { display: 'block' })];
    expect(differences(kit, ours, ['display'])).toEqual([
      'ul::after (node 1) display: the kit "inline", ours "block"',
    ]);
  });
});

describe('an element that is not a pseudo-element', () => {
  it('is always compared, whatever its content says', () => {
    const kit = [node('ul', { content: 'normal', display: 'flex' })];
    const ours = [node('ul', { content: 'normal', display: 'block' })];
    expect(differences(kit, ours)).toEqual(['ul (node 1) display: the kit "flex", ours "block"']);
    expect(drawsNothing(kit[0] as NodeStyles)).toBe(false);
  });

  it('is compared on its shape too', () => {
    const kit = [
      {
        ...node('path', { content: 'normal' }),
        box: [0, 0, 10, 10] as [number, number, number, number],
      },
    ];
    const ours = [
      {
        ...node('path', { content: 'normal' }),
        box: [0, 0, 10, 12] as [number, number, number, number],
      },
    ];
    expect(differences(kit, ours)).toEqual([
      "path (node 1): the shape's box differs (0,0,10,10 against 0,0,10,12)",
    ]);
  });
});

describe('which parts must show their keyboard focus', () => {
  it('lets WebKit off for a date input, which it never grants :focus-visible to', () => {
    expect(mustShowFocusVisible('webkit', 'input', 'date')).toBe(false);
  });

  it('lets WebKit off for the other four date and time types, and no others', () => {
    for (const type of ['time', 'datetime-local', 'month', 'week']) {
      expect(mustShowFocusVisible('webkit', 'input', type), type).toBe(false);
    }
    for (const type of ['text', 'email', 'number', 'checkbox', 'range', 'search', 'color']) {
      expect(mustShowFocusVisible('webkit', 'input', type), type).toBe(true);
    }
  });

  it('holds a WebKit text input, button and link to it', () => {
    expect(mustShowFocusVisible('webkit', 'input', 'text')).toBe(true);
    expect(mustShowFocusVisible('webkit', 'button', null)).toBe(true);
    expect(mustShowFocusVisible('webkit', 'a', null)).toBe(true);
  });

  it('holds a part that is not an input to it, whatever type it carries', () => {
    expect(mustShowFocusVisible('webkit', 'button', 'date')).toBe(true);
    expect(mustShowFocusVisible('webkit', 'a', 'date')).toBe(true);
  });

  it('holds a date input to it in Chromium, and in every engine but WebKit', () => {
    expect(mustShowFocusVisible('chromium', 'input', 'date')).toBe(true);
    expect(mustShowFocusVisible('firefox', 'input', 'date')).toBe(true);
    expect(mustShowFocusVisible('chromium', 'input', 'datetime-local')).toBe(true);
  });
});
