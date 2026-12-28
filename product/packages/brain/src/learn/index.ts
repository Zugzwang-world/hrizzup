/**
 * The gate and the learning. All of this runs on the server and never travels to a browser: what a
 * browser needs to use what was learnt (`Learnt`, `suggest`, `take`, `concepts`) is in the package itself.
 *
 * At the gate: `digest` a page, hand it to the store. Once a day: `learn` from what the store hands out,
 * hand the answer back. For a page: `readKnowledge` of what is live, and with the version and what was
 * struck it is a `Learnt`, which `suggest` takes as it is.
 */
export { PANEL, type PanelPage } from '../panel/panel.ts';
export { SHELF } from '../panel/shelf.ts';
export { type Learnt, NOTHING_LEARNT, whatItKnows } from '../pattern.ts';
export { ideasFor } from '../suggest.ts';
export { type LearntWay, readKnowledge, toPattern, wayId } from '../ways.ts';
export { type By, type Digest, type DigestThing, digest, type StepLike } from './digest.ts';
export { type Knowledge, type Learned, learn, learning, type Report } from './learn.ts';
export type { Read } from './people.ts';
export { BY, DIGEST_KEYS, DIGEST_WORDS } from './words.ts';
