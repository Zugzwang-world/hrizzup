import { describe, expect, it } from 'vitest';
import { reservedNames } from './reserved-names.ts';

/** A username's shape (data model, section 4.4): the database's `usernames_shape`, in code. */
function fitsUsernameShape(name: string): boolean {
  return (
    /^[a-z0-9][a-z0-9_]{1,28}[a-z0-9]$/.test(name) && /[a-z]/.test(name) && !name.includes('__')
  );
}

describe('reservedNames', () => {
  it('is sorted, one word after another in plain code-unit order', () => {
    expect([...reservedNames]).toEqual([...reservedNames].sort());
  });

  it('has no repeats', () => {
    expect(new Set(reservedNames).size).toBe(reservedNames.length);
  });

  it('holds only words that fit a username, so each could otherwise be claimed', () => {
    expect(reservedNames.filter((word) => !fitsUsernameShape(word))).toEqual([]);
  });

  it('holds every address the website has today, and the words people trust', () => {
    for (const word of ['api', 'auth', 'console', 'docs', 'privacy', 'sandbox', 'terms']) {
      expect(reservedNames).toContain(word);
    }
    for (const word of ['admin', 'support', 'no_reply', 'noreply', 'www']) {
      expect(reservedNames).toContain(word);
    }
  });

  it("knows what doesn't fit, so the shape check above can fail", () => {
    expect(fitsUsernameShape('ab')).toBe(false);
    expect(fitsUsernameShape('a__b')).toBe(false);
    expect(fitsUsernameShape('_ab')).toBe(false);
    expect(fitsUsernameShape('123')).toBe(false);
    expect(fitsUsernameShape('Admin')).toBe(false);
    expect(fitsUsernameShape('a'.repeat(31))).toBe(false);
    expect(fitsUsernameShape('no_reply')).toBe(true);
  });
});
