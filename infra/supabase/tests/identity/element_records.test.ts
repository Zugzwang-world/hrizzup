import {
  allRecords,
  checkRecordSettings,
  cssBalanced,
  cssValueOk,
  defaultSettings,
  defaultTokens,
  type ElementRecord,
  envelopeOk,
  jsonbTextBytes,
  longestSettings,
  randomSettings,
  textOk,
} from '@hrizzup/elements';
import {
  ACCEPTED_CSS_VALUES,
  BALANCED_CASES,
  bulkRecord,
  cssValueEdgeCases,
  ENVELOPE_SAMPLES,
  EXPONENT_SETTINGS,
  REFUSED_CSS_VALUES,
  SIZE_CORPUS,
  TEXT_CORPUS,
} from '@hrizzup/elements/fixtures';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

/**
 * The element records and their contract against the database (design, section 16, T20 to T27): the checks the code
 * makes (`@hrizzup/elements`) and the ones the database makes (`identity._element_key_ok`, `_settings_ok`,
 * `_css_value_ok`, `_css_balanced`, the `common.one_line` and `common.plain_text` domains, `octet_length` of
 * `jsonb`) are held to one another on the fresh database the Database check builds, so a limit changed on one side
 * and not the other fails here. The code may be stricter than the database (never looser), and where it is on
 * purpose the test says so.
 *
 * It runs inside `@hrizzup/database#test:db`, after the pgTAP tests, on the same fresh database. Each case is one
 * batched query.
 */

const address = process.env.TEST_DATABASE_URL;
if (!address) {
  throw new Error('Run these through `infra/slots/slot db test` (or `pnpm test:db`)');
}

const client = new pg.Client({
  connectionString: address,
  application_name: 'element-records-test',
});

beforeAll(async () => {
  await client.connect();
});
afterAll(async () => {
  await client.end();
});

/** What `identity._settings_ok` says of each JSON text, in order. */
async function settingsOk(texts: readonly string[]): Promise<boolean[]> {
  const { rows } = await client.query<{ ok: boolean }>(
    `select identity._settings_ok(t.v::jsonb) as ok
       from unnest($1::text[]) with ordinality as t(v, n) order by t.n`,
    [texts],
  );
  return rows.map((row) => row.ok);
}

/** What `identity._css_value_ok` says of each value, in order. */
async function cssOk(values: readonly string[]): Promise<boolean[]> {
  const { rows } = await client.query<{ ok: boolean }>(
    `select identity._css_value_ok(t.v) as ok
       from unnest($1::text[]) with ordinality as t(v, n) order by t.n`,
    [values],
  );
  return rows.map((row) => row.ok);
}

/** Whether the database accepts a text as the domain, in order (`pg_input_is_valid` swallows the refusal). */
async function domainOk(values: readonly string[], domain: string): Promise<boolean[]> {
  const { rows } = await client.query<{ ok: boolean }>(
    `select pg_input_is_valid(t.v, $2) as ok
       from unnest($1::text[]) with ordinality as t(v, n) order by t.n`,
    [values, domain],
  );
  return rows.map((row) => row.ok);
}

const json = (value: unknown): string => JSON.stringify(value);

/** A record's tokens at their defaults, with its slots' defaults: every token goes through its own grammar. */
function everyTokenAtItsDefault(record: ElementRecord) {
  return { tokens: defaultTokens(record), slots: defaultSettings(record).slots };
}

/** Every option's CSS value of every choice token, and every token's default as written. */
function tokenValues(record: ElementRecord): string[] {
  const values: string[] = [];
  for (const token of Object.values(record.tokens)) {
    if (token.type === 'choice') {
      for (const option of token.options) values.push(option.value);
    } else {
      values.push(token.default);
    }
  }
  return values;
}

describe('the records against the database', () => {
  it('has the eight records of the first library', () => {
    expect(allRecords.length).toBeGreaterThanOrEqual(8);
  });

  it('T20: every record key is a library ID the database accepts', async () => {
    const keys = allRecords.map((record) => record.key);
    const { rows } = await client.query<{ key: string; ok: boolean }>(
      `select t.v as key, identity._element_key_ok(t.v) as ok
         from unnest($1::text[]) with ordinality as t(v, n) order by t.n`,
      [keys],
    );
    expect(rows.map((row) => row.key)).toEqual(keys);
    expect(rows.filter((row) => !row.ok).map((row) => row.key)).toEqual([]);
  });

  it('T21: every default, every token at its default and every longest sample fits the envelope', async () => {
    const cases: { name: string; text: string }[] = [];
    for (const record of allRecords) {
      const id = `${record.key}@${record.version}`;
      cases.push({ name: `${id}: defaults`, text: json(defaultSettings(record)) });
      cases.push({
        name: `${id}: every token at its default`,
        text: json(everyTokenAtItsDefault(record)),
      });
      cases.push({ name: `${id}: longest`, text: json(longestSettings(record)) });
    }
    const answers = await settingsOk(cases.map((c) => c.text));
    expect(cases.filter((_, i) => !answers[i]).map((c) => c.name)).toEqual([]);
    // The code agrees: each one is valid for its own record.
    for (const record of allRecords) {
      for (const settings of [
        defaultSettings(record),
        everyTokenAtItsDefault(record),
        longestSettings(record),
      ]) {
        expect(checkRecordSettings(record, settings), record.key).toEqual({ ok: true });
      }
    }
  });

  it('T22: every choice option name is a value the database accepts as a token value', async () => {
    const names: string[] = [];
    for (const record of allRecords) {
      for (const token of Object.values(record.tokens)) {
        if (token.type === 'choice') for (const option of token.options) names.push(option.name);
      }
    }
    const answers = await cssOk(names);
    expect(names.filter((_, i) => !answers[i])).toEqual([]);
  });

  it('T23: random valid settings fit the database whenever the validator accepts them', async () => {
    const records = [...allRecords, bulkRecord];
    const cases: { name: string; text: string; accepted: boolean; tooBig: boolean }[] = [];
    for (const record of records) {
      const seeds = record === bulkRecord ? 40 : 100;
      for (let seed = 1; seed <= seeds; seed++) {
        const settings = randomSettings(record, seed);
        const problems = envelopeOk(settings);
        const result = checkRecordSettings(record, settings);
        cases.push({
          name: `${record.key}@${record.version} seed ${seed}`,
          text: json(settings),
          accepted: result.ok,
          tooBig: problems.some((problem) => problem.code === 'too_big'),
        });
      }
    }
    const answers = await settingsOk(cases.map((c) => c.text));
    // Never looser: what the validator accepts, the database accepts.
    expect(cases.filter((c, i) => c.accepted && !answers[i]).map((c) => c.name)).toEqual([]);
    // Where the validator says too big, so does the database.
    expect(cases.filter((c, i) => c.tooBig && answers[i]).map((c) => c.name)).toEqual([]);
    // The fuzz reaches both: the real records' samples are accepted, the bulk record reaches the size limit.
    expect(cases.filter((c) => c.accepted).length).toBeGreaterThan(300);
    expect(cases.filter((c) => c.tooBig).length).toBeGreaterThan(0);
  });

  it('T24: the CSS value check agrees with the database on every shared value', async () => {
    const values = new Set<string>([
      ...REFUSED_CSS_VALUES,
      ...ACCEPTED_CSS_VALUES,
      ...cssValueEdgeCases(),
      ...BALANCED_CASES.map((c) => c.value),
    ]);
    for (const record of allRecords) for (const value of tokenValues(record)) values.add(value);
    // The database can't hold a NUL; none of these do.
    const list = [...values];
    const answers = await cssOk(list);
    expect(
      list.filter((value, i) => cssValueOk(value) !== answers[i]),
      'values the code and the database disagree on',
    ).toEqual([]);
    // The tables say what they claim.
    const refused = await cssOk(REFUSED_CSS_VALUES);
    expect(REFUSED_CSS_VALUES.filter((_, i) => refused[i])).toEqual([]);
    const accepted = await cssOk(ACCEPTED_CSS_VALUES);
    expect(ACCEPTED_CSS_VALUES.filter((_, i) => !accepted[i])).toEqual([]);
  });

  it('T24: the balance check agrees with the database', async () => {
    const values = BALANCED_CASES.map((c) => c.value);
    const { rows } = await client.query<{ ok: boolean }>(
      `select identity._css_balanced(t.v) as ok
         from unnest($1::text[]) with ordinality as t(v, n) order by t.n`,
      [values],
    );
    const answers = rows.map((row) => row.ok);
    expect(answers).toEqual(BALANCED_CASES.map((c) => c.balanced));
    expect(values.map((value) => cssBalanced(value))).toEqual(answers);
  });

  it('T25: the text rules agree with the database domains', async () => {
    const corpus = [...TEXT_CORPUS];
    for (const [kind, domain] of [
      ['one_line', 'common.one_line'],
      ['plain_text', 'common.plain_text'],
    ] as const) {
      const answers = await domainOk(corpus, domain);
      expect(
        corpus
          .filter((text, i) => textOk(text, kind) !== answers[i])
          .map((text) => JSON.stringify(text)),
        `${kind}: strings the code and the database disagree on`,
      ).toEqual([]);
    }
  });

  it('T26: the size the code counts is the size the database stores', async () => {
    const { rows } = await client.query<{ bytes: number }>(
      `select octet_length(t.v::jsonb::text) as bytes
         from unnest($1::text[]) with ordinality as t(v, n) order by t.n`,
      [SIZE_CORPUS.map((value) => json(value))],
    );
    expect(SIZE_CORPUS.map((value) => jsonbTextBytes(value))).toEqual(rows.map((row) => row.bytes));
  });

  it('T27: the envelope agrees with the database on every sample', async () => {
    const answers = await settingsOk(ENVELOPE_SAMPLES.map((sample) => json(sample.settings)));
    // The samples say what the database says.
    expect(
      ENVELOPE_SAMPLES.filter((sample, i) => sample.accepted !== answers[i]).map(
        (sample) => sample.name,
      ),
      'samples whose stated answer is not the database',
    ).toEqual([]);
    // And the code agrees with the database.
    expect(
      ENVELOPE_SAMPLES.filter(
        (sample, i) => (envelopeOk(sample.settings).length === 0) !== answers[i],
      ).map((sample) => sample.name),
      'samples the envelope and the database disagree on',
    ).toEqual([]);
  });

  it('T27: settings holding an exponent are the one place the code is stricter', async () => {
    const answers = await settingsOk(EXPONENT_SETTINGS.map((settings) => json(settings)));
    expect(answers.every(Boolean)).toBe(true);
    for (const settings of EXPONENT_SETTINGS) {
      expect(envelopeOk(settings).map((problem) => problem.code)).toContain('not_json');
    }
  });
});
