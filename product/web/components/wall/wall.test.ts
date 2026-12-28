import { existsSync } from 'node:fs';
import { fit as check } from '@hrizzup/page';
import { shelf } from '@hrizzup/shelf/all';
import { describe, expect, it } from 'vitest';
import { examples } from '@/examples/index.ts';
import { lentFile } from '@/examples/lent.ts';
import { pictures } from '@/examples/pictures.ts';
import { sounds } from '@/examples/sounds.ts';
import { bandsOnPhone, cover, opening, spans } from './opening.ts';

describe('the opening of a page', () => {
  it.each(examples)('$word: whole bands from the top, nothing out of order', ({ page }) => {
    for (const fifths of [2, 4, 5, 8]) {
      const cut = opening(page, fifths);
      expect(cut.bands.length).toBeGreaterThan(0);
      expect(page.bands.slice(0, cut.bands.length).map(({ id }) => id)).toEqual(
        cut.bands.map(({ id }) => id),
      );
      const bands = new Set(cut.bands.map(({ id }) => id));
      expect(cut.things.every(({ band }) => bands.has(band))).toBe(true);
      for (const band of bands) expect(cut.things.some((thing) => thing.band === band)).toBe(true);
    }
    expect(opening(page, 8).things.length).toBeGreaterThanOrEqual(opening(page, 2).things.length);
  });

  it.each(examples)('$word: one to three bands of it on a phone', ({ page }) => {
    const cut = opening(page, 5);
    expect(bandsOnPhone(cut)).toBeGreaterThanOrEqual(1);
    expect(bandsOnPhone(cut)).toBeLessThanOrEqual(3);
  });

  it('never shows what its owner keeps hidden', () => {
    const [{ page } = { page: undefined }] = examples;
    if (!page) throw new Error('No example');
    const [first] = page.bands;
    const hidden = {
      ...page,
      bands: page.bands.map((band, at) => (at === 0 ? { ...band, hidden: true as const } : band)),
      things: page.things.map((thing, at) =>
        at === page.things.length - 1 ? { ...thing, hidden: true as const } : thing,
      ),
    };
    const cut = opening(hidden, 99);
    expect(cut.bands.map(({ id }) => id)).not.toContain(first?.id);
    expect(cut.things.map(({ id }) => id)).not.toContain(page.things.at(-1)?.id);
  });

  it('closes a gift with nothing of the page on its cover', () => {
    const gift = examples.find(({ page }) => page.gift);
    if (!gift) throw new Error('No gift');
    const closed = cover(gift.page, 'For Anna', 'from Tom');
    expect(closed.things).toHaveLength(1);
    expect(JSON.stringify(closed.things)).toContain('For Anna');
  });
});

describe('the wall', () => {
  it('fills every row, whatever stands on it', () => {
    for (let count = 1; count <= 60; count += 1) {
      const wide = spans(count);
      expect(wide).toHaveLength(count);
      let row = 0;
      for (const span of wide) {
        row += span;
        expect(row).toBeLessThanOrEqual(12);
        if (row === 12) row = 0;
      }
      expect(row).toBe(0);
    }
  });

  it('never splits two rows after each other the same way', () => {
    const rows = spans(12).filter((_, at) => at % 2 === 0);
    for (let at = 1; at < rows.length; at += 1) expect(rows[at]).not.toBe(rows[at - 1]);
  });
});

describe('the example pages', () => {
  it.each(examples)('$word: ids once each, no address but example.com', ({ page, files }) => {
    const ids = [...page.bands, ...page.things].map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const [found] of JSON.stringify(page).matchAll(/https?:\/\/[^"\\\s]+|[\w.]+@[\w.]+/g)) {
      expect(found).toMatch(/example\.(com|org|net)/);
    }
    for (const id of JSON.stringify(page).matchAll(/"(f_[a-z0-9]+)"/g)) {
      expect(Object.keys(files)).toContain(id[1]);
    }
  });

  it.each(examples)(
    '$word is a page the builder takes, without a word against it',
    ({ page, files }) => {
      const found = check(page, shelf, { files: { has: (id) => Object.hasOwn(files, id) } });
      expect(found.filter(({ code }) => code !== 'small')).toEqual([]);
      for (const [id, facts] of Object.entries(files)) expect(facts.id).toBe(id);
    },
  );

  it('give their elements only files an element may read, and each of those is there', () => {
    const all = examples.flatMap(({ page, files }) =>
      page.things
        .filter(({ is }) => !is.startsWith('own/'))
        .flatMap(({ fill }) => JSON.stringify(fill).match(/f_[A-Za-z0-9]{16}/g) ?? [])
        .map((id) => files[id]),
    );
    expect(all.length).toBeGreaterThan(10);
    const known = [...Object.values(pictures), ...Object.values(sounds)];
    for (const file of all) {
      for (const url of [file?.url, ...(file?.sizes ?? []).map(([, at]) => at)]) {
        expect(url).toMatch(/^\/files\/example\/[^/]+$/);
        const found = lentFile(url?.split('/').at(-1) ?? '', known);
        expect(existsSync(new URL(`../../examples/${found?.path}`, import.meta.url))).toBe(true);
      }
    }
    for (const name of ['../make.ts', 'nothing.webp', '', 'riders'])
      expect(lentFile(name, known)).toBeNull();
  });

  it('show through a private link what it is for, and hold no word of the rest', () => {
    const mika = examples.find(({ word }) => word === 'mika');
    const band = JSON.stringify(mika?.links.find(({ word }) => word === 'band')?.page);
    expect(band).toContain('a trombonist');
    expect(band).toContain('I study geology');
    for (const rest of ['beekeeper', 'octopus', 'essay', 'moped', 'juggler', 'mika@']) {
      expect(JSON.stringify(mika?.page)).toContain(rest);
      expect(band).not.toContain(rest);
    }
    const all = examples.flatMap(({ links }) => links);
    expect(all.every(({ page }) => page.things.length > 1)).toBe(true);
  });

  it('are each unlike the others in look', () => {
    const looks = examples.map(({ page }) => page.look.colours.join());
    expect(new Set(looks).size).toBe(looks.length);
  });
});
