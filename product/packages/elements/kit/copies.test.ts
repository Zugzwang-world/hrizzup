import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { listCopies, sha256 } from '../scripts/copies.ts';
import { allRecords, versionKey } from '../src/records/index.ts';

const copies = listCopies();

/** T5: each copy is the kit's files as they were taken, with the kit's commit and path. */
describe('the kit copies', () => {
  it('hold the first set of eight, and a record each', () => {
    expect(copies.map((copy) => versionKey(copy.key, copy.version))).toEqual(
      allRecords.map((record) => versionKey(record.key, record.version)).sort(),
    );
    expect(copies).toHaveLength(8);
  });

  describe.each(copies.map((copy) => [versionKey(copy.key, copy.version), copy] as const))(
    '%s',
    (_name, copy) => {
      it('has each file hash to what kit.json says, and no other file beside them', () => {
        const names = readdirSync(copy.directory)
          .filter((name) => name !== 'kit.json')
          .sort();
        expect(names).toEqual(Object.keys(copy.kitJson.files).sort());
        for (const name of names) {
          expect(sha256(readFileSync(join(copy.directory, name))), name).toBe(
            copy.kitJson.files[name],
          );
        }
      });

      it('holds the files the kit gives an element, never its preview image', () => {
        const names = Object.keys(copy.kitJson.files);
        for (const required of ['index.html', 'style.css', 'README.md', 'meta.json']) {
          expect(names).toContain(required);
        }
        expect(
          names.every((name) =>
            ['index.html', 'style.css', 'README.md', 'meta.json', 'script.js'].includes(name),
          ),
        ).toBe(true);
        expect(names.some((name) => /preview/.test(name))).toBe(false);
      });

      it('names the kit\u2019s commit (40 hex) and the element\u2019s path there', () => {
        expect(copy.kitJson.commit).toMatch(/^[0-9a-f]{40}$/);
        expect(copy.kitJson.path).toBe(`components/${copy.key}`);
      });

      it('has a kit.json written the way take writes it: keys sorted, two-space indent, a final new line', () => {
        const text = readFileSync(join(copy.directory, 'kit.json'), 'utf8');
        expect(text.endsWith('}\n')).toBe(true);
        expect(text).toBe(`${JSON.stringify(JSON.parse(text), null, 2)}\n`);
        const keys = Object.keys(JSON.parse(text) as object);
        expect(keys).toEqual([...keys].sort());
        const files = Object.keys(copy.kitJson.files);
        expect(files).toEqual([...files].sort((a, b) => (a < b ? -1 : 1)));
      });
    },
  );

  // The kit commit each copy was taken at, or last refreshed to (`kit take --refresh`, a look fix under the
  // same version). A refresh moves one line here, with the copy's kit.json and its record; T3 ties the last two.
  it('each come from the kit commit it was taken at, or refreshed to', () => {
    const taken = '08e5b103c4274ad6b484fb1ab665cbbca6f38b04';
    expect(
      Object.fromEntries(
        copies.map((copy) => [versionKey(copy.key, copy.version), copy.kitJson.commit]),
      ),
    ).toEqual({
      'content/about-me-card@1': '5a9d1d51cc42a4b57631ddfab36861b6f587a9cf',
      'content/blog-post-list@1': taken,
      'decorations/divider-lace-ribbon@1': taken,
      'navigation/animated-heading-link-boxes@1': taken,
      'navigation/named-rooms-link-hub@1': taken,
      'navigation/sidebar-link-boxes@1': taken,
      'social/contact-bullet-row-envelope@1': taken,
      'widgets/moon-phase@1': taken,
    });
  });
});
