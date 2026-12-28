import { describe, expect, it, vi } from 'vitest';
import { lookFrom } from '@/examples/remixed.ts';
import { getPages, wayOfLook } from './market.ts';

vi.mock('server-only', () => ({}));

describe('the way a look took', () => {
  it('goes back to where it began, the nearest first', async () => {
    const { from } = await wayOfLook('behind-the-station');
    expect(from.map(({ name }) => name)).toEqual(['Lou', 'The Bicycle Clinic', 'Samira']);
    expect((await wayOfLook('samira')).from).toEqual([]);
  });

  it('is the same way in both directions', async () => {
    const pages = await getPages();
    for (const { id, page } of pages) {
      const { from, became } = await wayOfLook(id);
      expect(from).toHaveLength(new Set(from.map(({ href }) => href)).size);
      for (const { href = '' } of became) {
        const after = await wayOfLook(href.split('/').at(-1) ?? '');
        expect(after.from[0]?.name).toBe(page.name);
      }
    }
  });

  it('leads only to pages that are there', async () => {
    const words = (await getPages()).map(({ id }) => id);
    for (const word of Object.entries(lookFrom).flat()) expect(words).toContain(word);
  });
});
