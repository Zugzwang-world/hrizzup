import { describe, expect, it } from 'vitest';
import { reservedSlugs } from './reserved-slugs.ts';

/** A link slug's shape (data model, section 4.5): the database's `links_slug_shape`, in code. */
function fitsSlugShape(slug: string): boolean {
  return /^[a-z]([a-z0-9-]{0,28}[a-z0-9])?$/.test(slug) && !slug.includes('--');
}

describe('reservedSlugs', () => {
  it('is sorted, one word after another in plain code-unit order', () => {
    expect([...reservedSlugs]).toEqual([...reservedSlugs].sort());
  });

  it('has no repeats', () => {
    expect(new Set(reservedSlugs).size).toBe(reservedSlugs.length);
  });

  it('holds only words that fit a link slug, so each could otherwise be taken', () => {
    expect(reservedSlugs.filter((word) => !fitsSlugShape(word))).toEqual([]);
  });

  it("holds the page's own forms and the ones later phases need", () => {
    for (const word of ['card', 'json', 'og', 'qr', 'entries', 'versions', 'resume', 'remix']) {
      expect(reservedSlugs).toContain(word);
    }
  });

  it("knows what doesn't fit, so the shape check above can fail", () => {
    expect(fitsSlugShape('work')).toBe(true);
    expect(fitsSlugShape('my-work')).toBe(true);
    expect(fitsSlugShape('1work')).toBe(false);
    expect(fitsSlugShape('work-')).toBe(false);
    expect(fitsSlugShape('a--b')).toBe(false);
    expect(fitsSlugShape('Work')).toBe(false);
    expect(fitsSlugShape('a'.repeat(31))).toBe(false);
    expect(fitsSlugShape('a'.repeat(30))).toBe(true);
  });
});
