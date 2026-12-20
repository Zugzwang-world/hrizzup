// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { listCopies } from '../../scripts/copies.ts';
import { defaultSettings } from '../contract/samples.ts';
import { allRecords, versionKey } from '../records/index.ts';
import { kitRoot, normalised, parseFragment } from './dom.ts';
import { viewMarkup } from './draw.ts';

/**
 * T28 (design, section 16): for each version, the view with its defaults gives the kit's own element root once
 * both are parsed and normalised (comments, `xmlns`, the kit's `href="#"` and `aria-current`, and every `rel`
 * left out; classes as sets, attributes as sorted lists; white space collapsed; IDs renamed by first
 * appearance). The kit's markup is read from the committed copies.
 */

const copies = new Map(listCopies().map((copy) => [versionKey(copy.key, copy.version), copy]));

/** The view's element for a record with its defaults, as a page would hold it (the instance `default`). */
function drawn(key: string): Element {
  const record = allRecords.find(
    (candidate) => versionKey(candidate.key, candidate.version) === key,
  );
  if (!record) throw new Error(`no record for ${key}`);
  const [root, ...rest] = parseFragment(viewMarkup(key, defaultSettings(record).slots));
  if (!root || rest.length > 0) throw new Error(`${key}: the view must have exactly one root`);
  return root;
}

describe('every view draws the kit’s own markup', () => {
  for (const record of allRecords) {
    const key = versionKey(record.key, record.version);
    it(key, () => {
      const copy = copies.get(key);
      expect(copy, `${key} has a kit copy`).toBeDefined();
      const slug = record.key.split('/')[1] as string;
      const kit = kitRoot(copy?.files['index.html'] as string, slug);
      expect(normalised(drawn(key))).toBe(normalised(kit));
    });
  }

  it('compares something: the normalised kit markup holds the root and its parts', () => {
    const copy = copies.get('content/about-me-card@1');
    const text = normalised(kitRoot(copy?.files['index.html'] as string, 'about-me-card'));
    expect(text.split('\n')[0]).toBe('<article class="ik-about-me-card">');
    expect(text).toContain('"Pim Okonkwo-Reyes "');
    expect(text.split('\n').length).toBeGreaterThan(60);
    expect(text).not.toContain('aria-current');
  });
});
