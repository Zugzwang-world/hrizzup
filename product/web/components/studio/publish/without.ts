import {
  type Band,
  type Json,
  type List,
  type Op,
  type Page,
  same,
  type Thing,
} from '@hrizzup/page';
import { goingWords } from '@/content/words/studio-going.ts';
import type { Act } from '../acts.ts';
import { withFiles } from '../people/with-files.ts';

type One = Band | Thing | List;

/** The page without these photos and sounds, in one step. Whatever showed one stays, and asks for another. */
export function takeOut(page: Page, files: readonly string[]): Act {
  const gone = new Set(files);
  const after = withFiles(page, (file) => (gone.has(file) ? undefined : file));
  const ops: Op[] = [];
  const changed = (
    place: 'bands' | 'things' | 'lists',
    from: readonly One[],
    to: readonly One[],
  ) => {
    for (const one of from) {
      const next = to.find((it) => it.id === one.id) as
        | Record<string, Json | undefined>
        | undefined;
      for (const [key, value] of Object.entries(one)) {
        // A part that stood on a photo stands on the page's own ground again.
        const now = key === 'ground' ? undefined : next?.[key];
        if (same(value, next?.[key])) continue;
        const at = `${place}/${one.id}/${key}`;
        ops.push(now === undefined ? { do: 'cut', at } : { do: 'set', at, to: now });
      }
    }
  };
  changed('bands', page.bands, after.bands);
  changed('things', page.things, after.things);
  changed('lists', page.lists, after.lists);
  if (page.look.ground.file && gone.has(page.look.ground.file)) {
    ops.push({ do: 'set', at: 'look/ground', to: { sort: 'plain' } });
  }
  return { ops, says: goingWords.going.wentWithout };
}
