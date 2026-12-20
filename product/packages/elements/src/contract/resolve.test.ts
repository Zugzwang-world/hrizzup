import { describe, expect, it } from 'vitest';
import { allRecords, records } from '../records/index.ts';
import { syntheticRecord } from './fixtures/index.ts';
import { resolveSettings } from './resolve.ts';
import { defaultSettings, type Settings } from './samples.ts';

const synthetic = (change: (settings: Settings) => void = () => {}): Settings => {
  const settings = defaultSettings(syntheticRecord);
  change(settings);
  return settings;
};

/** T15: rendering's check: tokens degrade one at a time, slots never do. */
describe('resolveSettings', () => {
  it('keeps a good token and leaves the settings\u2019 slots as they are', () => {
    const settings = synthetic((s) => {
      s.tokens['--ik-colour'] = '#123456';
    });
    expect(resolveSettings(syntheticRecord, settings)).toEqual({
      ok: true,
      style: { '--ik-colour': '#123456' },
      slots: settings.slots,
    });
  });

  it('writes nothing for tokens the settings don\u2019t name', () => {
    const result = resolveSettings(syntheticRecord, synthetic());
    expect(result).toEqual({ ok: true, style: {}, slots: defaultSettings(syntheticRecord).slots });
  });

  it('drops a bad, unknown or unknown-choice token alone, and keeps the rest', () => {
    const result = resolveSettings(
      syntheticRecord,
      synthetic((s) => {
        s.tokens['--ik-colour'] = '#123456';
        s.tokens['--ik-length'] = 'wide';
        s.tokens['--ik-nothing'] = '1px';
        s.tokens['--ik-choice'] = 'three';
        s.tokens['--ik-time'] = '1ms';
        s.tokens['--ik-font'] = 'Georgia';
        s.tokens['--ik-keyword'] = 'dashed';
      }),
    );
    expect(result).toEqual({
      ok: true,
      style: { '--ik-colour': '#123456', '--ik-keyword': 'dashed' },
      slots: defaultSettings(syntheticRecord).slots,
    });
  });

  it('writes a choice as its option\u2019s CSS value, never the stored name', () => {
    const result = resolveSettings(
      syntheticRecord,
      synthetic((s) => {
        s.tokens['--ik-choice'] = 'two';
      }),
    );
    expect(result).toEqual({
      ok: true,
      style: { '--ik-choice': '"\\2605"' },
      slots: defaultSettings(syntheticRecord).slots,
    });
  });

  it('writes a choice stored as its default\u2019s name, since it is the person\u2019s choice', () => {
    const result = resolveSettings(
      syntheticRecord,
      synthetic((s) => {
        s.tokens['--ik-choice'] = 'one';
      }),
    );
    expect(result).toEqual({
      ok: true,
      style: { '--ik-choice': '"\\2665"' },
      slots: defaultSettings(syntheticRecord).slots,
    });
  });

  it('gives bad_settings for a bad slot, never drawing defaults in its place', () => {
    const result = resolveSettings(
      syntheticRecord,
      synthetic((s) => {
        s.slots.line = '';
      }),
    );
    expect(result).toEqual({
      ok: false,
      reason: 'bad_settings',
      problems: [{ path: 'slots.line', code: 'too_short' }],
    });
  });

  it('gives bad_settings for a missing slot, an unknown slot, or a bad link', () => {
    expect(
      resolveSettings(
        syntheticRecord,
        synthetic((s) => {
          delete s.slots.line;
        }),
      ),
    ).toMatchObject({ ok: false, reason: 'bad_settings' });
    expect(
      resolveSettings(
        syntheticRecord,
        synthetic((s) => {
          s.slots.extra = 1;
        }),
      ),
    ).toMatchObject({ ok: false, reason: 'bad_settings' });
    expect(
      resolveSettings(
        syntheticRecord,
        synthetic((s) => {
          s.slots.site = 'javascript:alert(1)';
        }),
      ),
    ).toMatchObject({
      ok: false,
      reason: 'bad_settings',
      problems: [{ path: 'slots.site', code: 'bad_link' }],
    });
  });

  it('gives bad_settings when the envelope fails, an unsafe token value included', () => {
    expect(resolveSettings(syntheticRecord, null)).toMatchObject({
      ok: false,
      reason: 'bad_settings',
    });
    expect(
      resolveSettings(
        syntheticRecord,
        synthetic((s) => {
          s.tokens['--ik-colour'] = 'url(x)';
        }),
      ),
    ).toMatchObject({ ok: false, reason: 'bad_settings', problems: [{ code: 'unsafe_css' }] });
  });

  it('gives bad_settings, with missing_slot for every slot, for the database\u2019s empty settings of every record', () => {
    for (const record of allRecords) {
      const result = resolveSettings(record, { tokens: {}, slots: {} });
      expect(result.ok, record.key).toBe(false);
      if (result.ok) continue;
      expect(result.reason).toBe('bad_settings');
      const missing = new Set(
        result.problems.filter((p) => p.code === 'missing_slot').map((p) => p.path),
      );
      expect(missing, record.key).toEqual(
        new Set(Object.keys(record.slots).map((name) => `slots.${name}`)),
      );
    }
  });

  it('draws every record\u2019s defaults', () => {
    for (const record of allRecords) {
      expect(resolveSettings(record, defaultSettings(record)), record.key).toEqual({
        ok: true,
        style: {},
        slots: defaultSettings(record).slots,
      });
    }
  });

  it('writes the sidebar\u2019s bullet as its CSS value', () => {
    const record = records['navigation/sidebar-link-boxes@1'];
    const settings = defaultSettings(record);
    settings.tokens['--ik-bullet'] = 'star';
    expect(resolveSettings(record, settings)).toEqual({
      ok: true,
      style: { '--ik-bullet': '"\\2605"' },
      slots: settings.slots,
    });
  });
});
