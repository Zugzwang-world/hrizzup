import type { words } from '@hrizzup/brain';

/**
 * Everything the site takes from the brain's package, in one place (docs/brain/design.md, sections 2 and 4). The rest of `lib/brain`
 * imports from here only, and the tests that stand in for a call of the package do so here.
 *
 * **What a browser may have of it is `Learnt` and `NOTHING_LEARNT`** (from `@hrizzup/brain`, which `suggest` takes as it is). `digest`,
 * `learn`, the panel and the shelf's fixtures are server code, from `@hrizzup/brain/learn`: only the gate, the daily run and the
 * console page reach them, and `brain-bundle.test.ts` checks that no file a browser loads does.
 */
export {
  type Learnt,
  type LearntWay,
  NOTHING_LEARNT,
  PATTERNS,
  type PageLike,
  type Pattern,
  type ShelfLike,
  take,
  words,
} from '@hrizzup/brain';
export {
  type By,
  type Digest,
  digest,
  ideasFor,
  type Knowledge,
  type Learned,
  learning,
  PANEL,
  type PanelPage,
  type Read,
  type Report,
  readKnowledge,
  SHELF,
  type StepLike,
  toPattern,
  wayId,
} from '@hrizzup/brain/learn';

/** A thing's word: its kind, or what its list is made of. */
export type Word = words.Word;
