/**
 * The contract's entry (design, section 4): types, the registry of element records, the validator, the
 * samples, the words and the link and size rules. It imports no React, no view, no behaviour and nothing under
 * `render/`, so the database's tests and, later, the API use it as it is (`contract/no-react.test.ts` walks
 * these imports to prove it).
 */

export {
  type CheckResult,
  checkField,
  checkRecordSettings,
  checkSettings,
  slotProblems,
  tokenProblems,
} from './contract/check.ts';
export { NAMED_COLOURS } from './contract/colours.ts';
export { codePoints, cssBalanced, cssValueOk } from './contract/css-value.ts';
export { dateOk } from './contract/dates.ts';
export {
  envelopeOk,
  MAX_PROBLEMS,
  MAX_SLOTS,
  MAX_TOKENS,
  SETTINGS_MAX_BYTES,
} from './contract/envelope.ts';
export { FONT_STACKS } from './contract/fonts.ts';
export { notJsonProblems } from './contract/json.ts';
export {
  hostOk,
  LINK_MAX,
  type LinkField,
  linkOk,
  linkRel,
  normaliseLink,
  schemesOf,
} from './contract/links.ts';
export { type ElementLink, linksOf } from './contract/links-of.ts';
export { type Resolved, resolveSettings } from './contract/resolve.ts';
export {
  defaultSettings,
  defaultTokens,
  longestSettings,
  randomSettings,
  type Settings,
  shortestSettings,
} from './contract/samples.ts';
export { jsonbTextBytes } from './contract/size.ts';
export { type TextKind, textOk } from './contract/text.ts';
export { colourOk, lengthOk, timeMilliseconds, tokenProblem } from './contract/tokens.ts';
export type {
  ChoiceOption,
  DataContract,
  ElementRecord,
  Field,
  FieldValue,
  Json,
  Kind,
  LinkScheme,
  Problem,
  ProblemCode,
  Slot,
  SlotValues,
  Source,
  TokenName,
  TokenOption,
  TokenSpec,
} from './contract/types.ts';
export { wordField, wordsOf } from './contract/words.ts';
export { allRecords, findRecord, records, versionKey } from './records/index.ts';
