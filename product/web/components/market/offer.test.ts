import { emptyPage, type Page, shown } from '@hrizzup/page';
import { shelf } from '@hrizzup/shelf/all';
import { describe, expect, it } from 'vitest';
import { examples } from '@/examples/index.ts';
import { lookAlone, onNobody, ownPages } from './offer.ts';

const all = { show: [], hide: [], news: 'show' } as const;

describe('what goes along when a look is given away', () => {
  it('shows the look, and not one word or picture of its owner’s', () => {
    for (const { page } of examples) {
      const given = onNobody(page);
      const said = JSON.stringify(given);
      expect(given.look.colours).toEqual(page.look.colours);
      expect(said).not.toContain(page.name);
      expect(said).not.toContain('f_');
      expect(shown(given, all, shelf).things).toHaveLength(3);
    }
  });

  it('leaves the photo behind a page with its owner', () => {
    const page: Page = { ...emptyPage('person', 'Bo') };
    page.look = { ...page.look, ground: { sort: 'photo', file: 'f_1', scale: 2 } };
    expect(lookAlone(page.look).ground).toEqual({ sort: 'plain' });
    const paper = { ...page.look, ground: { sort: 'paper' as const, is: 'kraft' } };
    expect(lookAlone(paper).ground).toEqual({ sort: 'paper', is: 'kraft' });
  });

  it('is their own page, the one they touched last; a gift isn’t theirs to give away', () => {
    const pages = [
      { id: 'a', sort: 'mine', touched: '2026-12-01T10:00:00Z' },
      { id: 'b', sort: 'gift', touched: '2026-12-03T10:00:00Z' },
      { id: 'c', sort: 'mine', touched: '2026-12-02T10:00:00Z' },
    ];
    expect(ownPages(pages).map(({ id }) => id)).toEqual(['c', 'a']);
  });
});
