import { describe, expect, it } from 'vitest';
import { checkField, checkRecordSettings, checkSettings } from './check.ts';
import { syntheticRecord } from './fixtures/index.ts';
import { defaultSettings, type Settings } from './samples.ts';
import type { Field, Problem } from './types.ts';

/** The defaults, with one slot or token changed. */
function with_(change: (settings: Settings) => void): Settings {
  const settings = defaultSettings(syntheticRecord);
  change(settings);
  return settings;
}

const problemsOf = (settings: unknown): Problem[] => {
  const result = checkRecordSettings(syntheticRecord, settings);
  return result.ok ? [] : result.problems;
};

/** T9: a synthetic record with every field and token type: each problem code at least once, at the right path. */
describe('checkRecordSettings', () => {
  it('accepts the defaults', () => {
    expect(checkRecordSettings(syntheticRecord, defaultSettings(syntheticRecord))).toEqual({
      ok: true,
    });
  });

  it('says not_json for what is not plain JSON, and for numbers written with an exponent', () => {
    for (const value of [
      Number.NaN,
      Number.POSITIVE_INFINITY,
      1e21,
      1e-7,
      undefined,
      () => 1,
      10n,
      Symbol('x'),
    ]) {
      expect(
        problemsOf(
          with_((s) => {
            s.slots.count = value;
          }),
        ),
        String(typeof value),
      ).toEqual([{ path: 'slots.count', code: 'not_json' }]);
    }
    expect(
      problemsOf(
        with_((s) => {
          s.slots.line = 'a\u0000b';
        }),
      )[0]?.code,
    ).toBe('not_json');
    expect(
      problemsOf(
        with_((s) => {
          s.slots.line = 'a\ud800b';
        }),
      )[0]?.code,
    ).toBe('not_json');
    expect(
      problemsOf(
        with_((s) => {
          s.slots.line = new Date(0);
        }),
      )[0]?.code,
    ).toBe('not_json');
    expect(
      problemsOf(
        with_((s) => {
          s.slots.line = new Map();
        }),
      )[0]?.code,
    ).toBe('not_json');
    expect(
      problemsOf(
        Object.assign(Object.create({ inherited: 1 }), defaultSettings(syntheticRecord)),
      )[0]?.code,
    ).toBe('not_json');
  });

  it('refuses a hole in a list as not_json', () => {
    const items = new Array(2);
    items[0] = 'a';
    expect(
      problemsOf(
        with_((s) => {
          s.slots.items = items;
        }),
      )[0],
    ).toEqual({
      path: 'slots.items[1]',
      code: 'not_json',
    });
  });

  it('answers the envelope\u2019s clauses first', () => {
    expect(problemsOf(null)[0]?.code).toBe('not_object');
    expect(problemsOf({ tokens: {} })[0]?.code).toBe('bad_keys');
    expect(
      problemsOf(
        with_((s) => {
          s.tokens['--ik-colour'] = 'url(x)';
        }),
      )[0],
    ).toEqual({
      path: 'tokens.--ik-colour',
      code: 'unsafe_css',
    });
    expect(
      problemsOf(
        with_((s) => {
          s.tokens['--ik-Bad'] = '1';
        }),
      )[0]?.code,
    ).toBe('bad_name');
    const huge = with_((s) => {
      s.slots.story = 'x'.repeat(40_000);
    });
    expect(problemsOf(huge)[0]?.code).toBe('too_big');
    expect(
      problemsOf({
        tokens: Object.fromEntries(Array.from({ length: 41 }, (_, i) => [`--ik-t${i}`, '1'])),
        slots: {},
      })[0]?.code,
    ).toBe('too_many_tokens');
    expect(
      problemsOf({
        tokens: {},
        slots: Object.fromEntries(Array.from({ length: 61 }, (_, i) => [`s${i}`, 1])),
      })[0]?.code,
    ).toBe('too_many_slots');
    expect(problemsOf({ tokens: { '--ik-colour': 1 }, slots: {} })[0]?.code).toBe('not_a_string');
  });

  it('names an unknown element', () => {
    expect(checkSettings('nope/nothing', 1, { tokens: {}, slots: {} })).toEqual({
      ok: false,
      problems: [{ path: '', code: 'unknown_element' }],
    });
    expect(checkSettings('constructor', 1, {})).toEqual({
      ok: false,
      problems: [{ path: '', code: 'unknown_element' }],
    });
    expect(checkSettings('content/about-me-card', 2, { tokens: {}, slots: {} }).ok).toBe(false);
  });

  it('names tokens: unknown ones, without a throw for names on the prototype', () => {
    expect(
      problemsOf(
        with_((s) => {
          s.tokens['--ik-nothing'] = '1';
        }),
      ),
    ).toEqual([{ path: 'tokens.--ik-nothing', code: 'unknown_token' }]);
    const proto = JSON.parse(
      '{"tokens": {"--ik-constructor": "1", "--ik-proto": "1"}, "slots": {}}',
    );
    expect(problemsOf(proto).map((p) => p.code)).toContain('unknown_token');
    expect(
      problemsOf({ tokens: {}, slots: JSON.parse('{"__proto__": 1, "constructor": 2}') }).map(
        (p) => p.code,
      ),
    ).toContain('bad_name');
  });

  it.each([
    ['colour', '--ik-colour', 'blue-ish', 'bad_value'],
    ['length', '--ik-length', '-2px', 'bad_value'],
    ['signed length', '--ik-signed', '-2px', null],
    ['time too fast', '--ik-time', '50ms', 'out_of_range'],
    ['time malformed', '--ik-time', 'soon', 'bad_value'],
    ['number too big', '--ik-number', '11', 'out_of_range'],
    ['number malformed', '--ik-number', 'ten', 'bad_value'],
    ['whole number', '--ik-whole', '2.5', 'out_of_range'],
    ['font', '--ik-font', 'Comic Sans MS', 'unknown_font'],
    ['keyword', '--ik-keyword', 'dotted', 'unknown_keyword'],
    ['choice', '--ik-choice', 'three', 'unknown_choice'],
    [
      'choice by its CSS value (the envelope refuses the backslash first)',
      '--ik-choice',
      '"\\2665"',
      'unsafe_css',
    ],
  ])('checks a %s token', (_name, token, value, code) => {
    const problems = problemsOf(
      with_((s) => {
        s.tokens[token] = value;
      }),
    );
    expect(problems).toEqual(code === null ? [] : [{ path: `tokens.${token}`, code }]);
  });

  it('names slots: unknown, missing, and the same for a group\u2019s fields', () => {
    expect(
      problemsOf(
        with_((s) => {
          s.slots.nothing = 1;
        }),
      ),
    ).toEqual([{ path: 'slots.nothing', code: 'unknown_slot' }]);
    expect(
      problemsOf(
        with_((s) => {
          delete s.slots.line;
        }),
      ),
    ).toEqual([{ path: 'slots.line', code: 'missing_slot' }]);
    expect(
      problemsOf(
        with_((s) => {
          s.slots.box = { a: '' };
        }),
      ),
    ).toEqual([{ path: 'slots.box.b', code: 'missing_field' }]);
    expect(
      problemsOf(
        with_((s) => {
          s.slots.box = { a: '', b: 0, c: 1 };
        }),
      ),
    ).toEqual([{ path: 'slots.box.c', code: 'unknown_field' }]);
  });

  it.each([
    ['text of the wrong type', 'line', 1, 'wrong_type'],
    ['text too short', 'line', '', 'too_short'],
    ['text too long', 'line', 'x'.repeat(21), 'too_long'],
    ['text of exactly the maximum', 'line', 'x'.repeat(20), null],
    ['text counted in characters', 'line', '😀'.repeat(20), null],
    ['text too long in characters', 'line', '😀'.repeat(21), 'too_long'],
    ['text with a hidden character', 'line', 'a\u200Bb', 'bad_text'],
    ['text with a new line', 'line', 'a\nb', 'bad_text'],
    ['text with a space at the end', 'line', 'a ', 'bad_text'],
    ['a slug with capitals', 'slug', 'Abc', 'bad_pattern'],
    ['a slug with a double hyphen', 'slug', 'a--b', 'bad_pattern'],
    ['a slug with a trailing hyphen', 'slug', 'a-', 'bad_pattern'],
    ['an empty optional slug', 'slug', '', null],
    ['long text with a new line inside', 'story', 'a\nb', null],
    ['long text starting with a new line', 'story', '\nb', 'bad_text'],
    ['long text too long', 'story', 'x'.repeat(101), 'too_long'],
    ['a number of the wrong type', 'count', '3', 'wrong_type'],
    ['a number out of range', 'count', 11, 'out_of_range'],
    ['a number below range', 'count', -1, 'out_of_range'],
    ['a fraction where a whole number is wanted', 'count', 2.5, 'out_of_range'],
    ['a fraction where one is allowed', 'ratio', 0.25, null],
    ['a boolean of the wrong type', 'flag', 'yes', 'wrong_type'],
    ['a boolean', 'flag', true, null],
    ['a choice of the wrong type', 'mode', 1, 'wrong_type'],
    ['an unknown choice', 'mode', 'c', 'unknown_choice'],
    ['a date of the wrong type', 'when', 20261219, 'wrong_type'],
    ['a date that isn\u2019t real', 'when', '2027-02-29', 'bad_date'],
    ['a link of the wrong type', 'site', 1, 'wrong_type'],
    ['a link that isn\u2019t one', 'site', 'javascript:alert(1)', 'bad_link'],
    ['a link not set', 'site', '', null],
    ['a link set', 'site', 'https://example.com/', null],
    ['a link of a scheme the field doesn\u2019t allow', 'mail', 'https://example.com/', 'bad_link'],
    [
      'a link over the field\u2019s maximum',
      'mail',
      `mailto:${'w'.repeat(64)}@example.com`,
      'bad_link',
    ],
    ['a required link not set', 'must', '', 'bad_link'],
    ['a profile link that is an email', 'profile', 'mailto:a@b.example', 'bad_link'],
    ['a profile link', 'profile', 'https://example.com/me', null],
    ['a list of the wrong type', 'items', 'a', 'wrong_type'],
    ['a list too short', 'items', [], 'too_few'],
    ['a list too long', 'items', ['a', 'b', 'c', 'd'], 'too_many'],
    ['a group of the wrong type', 'box', [], 'wrong_type'],
    ['a group of null', 'box', null, 'wrong_type'],
  ])('checks %s', (_name, slot, value, code) => {
    const problems = problemsOf(
      with_((s) => {
        s.slots[slot] = value;
      }),
    );
    expect(problems).toEqual(code === null ? [] : [{ path: `slots.${slot}`, code }]);
  });

  it('gives the path of a problem inside lists and groups', () => {
    expect(
      problemsOf(
        with_((s) => {
          s.slots.items = ['ok', 'toolong!'];
        }),
      ),
    ).toEqual([{ path: 'slots.items[1]', code: 'too_long' }]);
    expect(
      problemsOf(
        with_((s) => {
          s.slots.people = [
            { name: 'Pim', tags: ['a', 'b', 'c'] },
            { name: '', tags: [] },
          ];
        }),
      ),
    ).toEqual([
      { path: 'slots.people[0].tags', code: 'too_many' },
      { path: 'slots.people[1].name', code: 'too_short' },
    ]);
  });

  it('runs the record\u2019s own rule, with its name, once every slot passes', () => {
    expect(
      problemsOf(
        with_((s) => {
          s.slots.line = 'forbidden';
        }),
      ),
    ).toEqual([{ path: 'slots.line', code: 'rule', rule: 'not_forbidden' }]);
    expect(
      problemsOf(
        with_((s) => {
          s.slots.line = 'forbidden';
          s.slots.count = 99;
        }),
      ),
    ).toEqual([{ path: 'slots.count', code: 'out_of_range' }]);
  });

  it('keeps at most 50 problems', () => {
    const problems = problemsOf(
      with_((s) => {
        s.slots.people = Array.from({ length: 3 }, () => ({ name: '', tags: ['', ''] }));
        s.slots.items = ['', '', ''];
      }),
    );
    expect(problems.length).toBeLessThanOrEqual(50);
    expect(problems.length).toBeGreaterThan(5);
  });
});

describe('checkField', () => {
  it('stops adding at 50 problems however many it is given', () => {
    const field: Field = {
      kind: 'list',
      label: 'L',
      min: 0,
      max: 100,
      of: { kind: 'text', label: 'T', min: 1, max: 2 },
    };
    const out: Problem[] = [];
    checkField(
      field,
      Array.from({ length: 100 }, () => ''),
      'x',
      out,
    );
    expect(out).toHaveLength(50);
  });
});
