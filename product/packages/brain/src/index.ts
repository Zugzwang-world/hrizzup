/**
 * The brain's calls. Plain code: no AI, no network, no storage. Everything here runs where the page is,
 * in its owner's browser or on the server that serves it, and gives back plain data.
 */
export { brief } from './brief.ts';
export { apart, cardOf, matches, OWN, stepsApart } from './card.ts';
export { concepts } from './concepts.ts';
export { CARDS, cardFor } from './knowledge/cards.ts';
export { PATTERNS } from './knowledge/patterns.ts';
export { goesOf } from './lexicon.ts';
export { near, order } from './order.ts';
export type {
  BandLike,
  FactsLike,
  ItemLike,
  Json,
  ListLike,
  LookLike,
  Op,
  PageLike,
  RecipeLike,
  RecordLike,
  ShelfLike,
  ThingLike,
  Way,
} from './page.ts';
export { type Learnt, NOTHING_LEARNT, type Pattern, whatItKnows } from './pattern.ts';
export { fits, lifeOf, type PickFor, pick } from './pick.ts';
export { isAbout, recipeFor } from './pour.ts';
export { cardOfPage, cardOfThing, type Found, type Seen, see } from './see.ts';
export { type Changes, type Measured, measure, type Still, sort } from './sort.ts';
export { type Asked, book, ideasFor, suggest, take } from './suggest.ts';
export { tasteOf } from './taste.ts';
export type {
  AnswersLike,
  Ask,
  Broken,
  Card,
  Concept,
  Facets,
  How,
  Idea,
  Move,
  Picked,
  Taken,
  Taste,
} from './types.ts';
export type { LearntWay } from './ways.ts';
export * as words from './words.ts';
