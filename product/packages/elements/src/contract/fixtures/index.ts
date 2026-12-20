/**
 * What the contract's tests share with the database's (`@hrizzup/elements/fixtures`): tables and corpora both
 * sides are held to, and a synthetic record. Plain data; never imported by anything that ships.
 */
export {
  ACCEPTED_CSS_VALUES,
  BALANCED_CASES,
  cssValueEdgeCases,
  REFUSED_CSS_VALUES,
} from './css-values.ts';
export {
  ENVELOPE_SAMPLES,
  type EnvelopeSample,
  EXPONENT_SETTINGS,
  sizedSettings,
} from './envelope.ts';
export { SIZE_CORPUS } from './size.ts';
export { bulkRecord, syntheticRecord } from './synthetic.ts';
export { TEXT_CORPUS } from './text.ts';
