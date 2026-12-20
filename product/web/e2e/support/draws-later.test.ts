import { describe, expect, it } from 'vitest';
import { SHOW_ALL_SCRIPT, SHOW_ALL_SHEET } from './draws-later.ts';

/**
 * The checks' sheet that draws every slot (docs/design/pages-speed.md, section 6.2, T25 and T26): its text, and the script that
 * adopts it. The checks that use it, the Screen check and the Speed check, prove the rest on real pages.
 */

describe("the checks' sheet", () => {
  it('draws everything except what is `hidden`, with `!important` so it beats the page', () => {
    expect(SHOW_ALL_SHEET).toBe('*:not([hidden]){content-visibility:visible!important}');
  });

  it('is adopted as a constructed sheet, never a node in the page', () => {
    expect(SHOW_ALL_SCRIPT).toContain('new CSSStyleSheet()');
    expect(SHOW_ALL_SCRIPT).toContain('replaceSync(');
    expect(SHOW_ALL_SCRIPT).toContain(
      'document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet]',
    );
    expect(SHOW_ALL_SCRIPT).not.toMatch(/appendChild|append\(|insertBefore|createElement/);
  });

  it('carries the sheet exactly, as one string the script reads', () => {
    expect(SHOW_ALL_SCRIPT).toContain(JSON.stringify(SHOW_ALL_SHEET));
  });

  it('is a script that runs as it stands, before or after the page loads', () => {
    const sheets: string[] = [];
    const adopted: unknown[] = [];
    class FakeSheet {
      replaceSync(text: string) {
        sheets.push(text);
      }
    }
    const document = {
      get adoptedStyleSheets() {
        return adopted;
      },
      set adoptedStyleSheets(value: unknown[]) {
        adopted.splice(0, adopted.length, ...value);
      },
    };
    new Function('document', 'CSSStyleSheet', SHOW_ALL_SCRIPT)(document, FakeSheet);
    expect(sheets).toEqual([SHOW_ALL_SHEET]);
    expect(adopted).toHaveLength(1);
  });
});
