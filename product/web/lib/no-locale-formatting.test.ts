import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// The console and the sandbox write their times by plain arithmetic, so a page never makes the
// browser load its locale data while it is loading (the Speed check's busy time, on a fresh test
// machine). These are the files on their pages' path; none may ask for locale formatting,
// in code or in a comment (write "the browser's locale formatting" instead).
const FILES = [
  'lib/console-format.ts',
  'components/sandbox/classes.ts',
  'components/sandbox/nav.tsx',
];

describe("the console's and the sandbox's code path", () => {
  it.each(FILES)('%s uses no locale formatting', (file) => {
    const text = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
    expect(text.length).toBeGreaterThan(0);
    expect(text).not.toMatch(/\bIntl\b|toLocale/);
  });
});
