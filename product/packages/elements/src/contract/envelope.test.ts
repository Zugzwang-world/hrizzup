import { describe, expect, it } from 'vitest';
import { envelopeOk, MAX_PROBLEMS } from './envelope.ts';
import { ENVELOPE_SAMPLES, EXPONENT_SETTINGS, sizedSettings } from './fixtures/index.ts';
import { jsonbTextBytes } from './size.ts';

/** T8: each envelope clause (`identity._settings_ok`'s), at the edge on each side. */
describe('envelopeOk', () => {
  it.each(ENVELOPE_SAMPLES.map((item) => [item.name, item]))('%s', (_name, item) => {
    const sample = item as (typeof ENVELOPE_SAMPLES)[number];
    expect(envelopeOk(sample.settings).length === 0).toBe(sample.accepted);
  });

  it('says why: the clause that fails, at the path that fails', () => {
    expect(envelopeOk(null)).toEqual([{ path: '', code: 'not_object' }]);
    expect(envelopeOk([])).toEqual([{ path: '', code: 'not_object' }]);
    expect(envelopeOk({ tokens: {} })).toEqual([{ path: '', code: 'bad_keys' }]);
    expect(envelopeOk({ tokens: [], slots: {} })).toEqual([{ path: 'tokens', code: 'not_object' }]);
    expect(envelopeOk({ tokens: {}, slots: 1 })).toEqual([{ path: 'slots', code: 'not_object' }]);
    expect(envelopeOk(sizedSettings(32_769))).toEqual([{ path: '', code: 'too_big' }]);
    expect(envelopeOk({ tokens: { '--ik-A': '1' }, slots: {} })).toEqual([
      { path: 'tokens.--ik-A', code: 'bad_name' },
    ]);
    expect(envelopeOk({ tokens: { '--ik-a': 1 }, slots: {} })).toEqual([
      { path: 'tokens.--ik-a', code: 'not_a_string' },
    ]);
    expect(envelopeOk({ tokens: { '--ik-a': 'url(x)' }, slots: {} })).toEqual([
      { path: 'tokens.--ik-a', code: 'unsafe_css' },
    ]);
    expect(envelopeOk({ tokens: {}, slots: { Bad: 1 } })).toEqual([
      { path: 'slots.Bad', code: 'bad_name' },
    ]);
  });

  it('counts exactly 32,768 bytes in and 32,769 out', () => {
    expect(jsonbTextBytes(sizedSettings(32_768))).toBe(32_768);
    expect(jsonbTextBytes(sizedSettings(32_769))).toBe(32_769);
    expect(envelopeOk(sizedSettings(32_768))).toEqual([]);
    expect(envelopeOk(sizedSettings(32_769))[0]?.code).toBe('too_big');
  });

  it('says too many tokens and too many slots', () => {
    const tokens = Object.fromEntries(Array.from({ length: 41 }, (_, i) => [`--ik-t${i}`, '1']));
    const slots = Object.fromEntries(Array.from({ length: 61 }, (_, i) => [`s${i}`, 1]));
    expect(envelopeOk({ tokens, slots })).toEqual([
      { path: 'tokens', code: 'too_many_tokens' },
      { path: 'slots', code: 'too_many_slots' },
    ]);
  });

  it('caps its problems at 50', () => {
    const tokens = Object.fromEntries(Array.from({ length: 40 }, (_, i) => [`--ik-T${i}`, '1']));
    const slots = Object.fromEntries(Array.from({ length: 40 }, (_, i) => [`Bad${i}`, 1]));
    expect(envelopeOk({ tokens, slots })).toHaveLength(MAX_PROBLEMS);
  });

  it('refuses a number written with an exponent as not_json, which the database would accept', () => {
    for (const settings of EXPONENT_SETTINGS) {
      expect(envelopeOk(settings)[0]?.code).toBe('not_json');
    }
  });

  it('refuses what is not plain JSON before anything else', () => {
    expect(envelopeOk(undefined)[0]?.code).toBe('not_json');
    expect(envelopeOk({ tokens: {}, slots: { n: Number.NaN } })[0]?.code).toBe('not_json');
    expect(envelopeOk({ tokens: {}, slots: { n: undefined } })[0]?.code).toBe('not_json');
  });
});
