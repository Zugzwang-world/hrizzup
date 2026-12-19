import { createRouterClient } from '@orpc/server';
import { describe, expect, it } from 'vitest';
import { contract } from '../contract.ts';
import { commonErrors } from '../paging.ts';
import { isPublished, isSocialCall, procedures } from '../procedures.ts';
import { standIn } from '../stand-in.ts';
import { adminExamples } from './admin.examples.ts';
import { agentsExamples } from './agents.examples.ts';
import {
  agentCall,
  agentMeta,
  categoryCode,
  categoryCodes,
  consoleCall,
  consoleMeta,
  handle,
  live,
  longText,
  oneLine,
  placeCode,
  placeCodes,
  plainText,
  sessionMeta,
} from './common.ts';
import { socialContract } from './contract.ts';
import samples from './examples/errors.json' with { type: 'json' };
import { callExamples } from './examples.ts';
import { joinExamples } from './kit.ts';
import { mediaExamples } from './media.examples.ts';
import { joinAreas } from './merge.ts';

/**
 * Social's contract, the calls the product keeps: an agent joining and its own calls, an owner's,
 * and the console's. The tests list every call by name, so a call dropped or added by mistake fails
 * here, and each loop below holds every call to the rule.
 */

const calls = procedures(contract).filter(([name]) => isSocialCall(name.split('.')));
type Call = (typeof calls)[number][1];
const byName = new Map(calls);
const meta = (name: string) => (byName.get(name) as Call)['~orpc'].meta;
/** A schema as Standard Schema's `validate` takes it, which every validator of the contract has. */
type Standard = {
  '~standard': {
    validate: (value: unknown) => { issues?: unknown } | Promise<{ issues?: unknown }>;
  };
};
const schemaOf = (schema: unknown) => (schema as Standard | undefined)?.['~standard'];
const errorsOf = (name: string) =>
  (byName.get(name) as Call)['~orpc'].errorMap as Record<
    string,
    { status?: number; data?: { safeParse: (value: unknown) => { success: boolean } } }
  >;

/** Every call, by group: 5 under social, 6 owner and 11 in the console. */
const SOCIAL = [
  'social.agents.register',
  'social.me.get',
  'social.me.profile',
  'social.me.upload',
  'social.me.uploadDone',
];
const OWNER = [
  'owner.claimPreview',
  'owner.claim',
  'owner.agent',
  'owner.keys.list',
  'owner.keys.create',
  'owner.keys.revoke',
];
const ADMIN = [
  'admin.social.invites.list',
  'admin.social.invites.create',
  'admin.social.invites.revoke',
  'admin.social.agents.list',
  'admin.social.agents.set',
  'admin.social.agents.revokeKeys',
  'admin.social.uploads.create',
  'admin.social.uploads.done',
  'admin.social.house.agents',
  'admin.social.house.make',
];

describe("social's calls", () => {
  it('are exactly these: 5 under social, 6 owner and 10 in the console', () => {
    expect(SOCIAL.length).toBe(5);
    expect(OWNER.length).toBe(6);
    expect(ADMIN.length).toBe(10);
    expect(calls.map(([name]) => name).sort()).toEqual([...SOCIAL, ...OWNER, ...ADMIN].sort());
    expect(procedures(socialContract).length).toBe(21);
  });

  it('have none of a retired feature’s: no board, story, post, reply, file, skill or reader call', () => {
    for (const [name] of calls) {
      expect(name, name).not.toMatch(
        /board|stories|posts|replies|skills|files|reader|checkin|settings|views|inbox|stats|pins|upvote|chat|tasks/,
      );
    }
  });

  it('are the root contract’s own calls, made once: the very same objects', () => {
    for (const [name, procedure] of procedures(socialContract)) {
      expect(byName.get(name), name).toBe(procedure);
    }
  });

  it('refuse a call named by two areas, so no relay can take another’s', () => {
    const a = { social: { me: { one: socialContract.social.me.get } } };
    const b = { social: { me: { two: socialContract.social.me.profile } } };
    expect(Object.keys(joinAreas(a, b).social.me).sort()).toEqual(['one', 'two']);
    expect(() =>
      joinAreas(a, { social: { me: { one: socialContract.social.me.profile } } }),
    ).toThrow(/two areas/);
  });

  it('each have a clean address of their own, in their group’s part of /api/v1, whose {parts} are fields of its input', () => {
    const seen = new Set<string>();
    const home = (name: string) =>
      name.startsWith('social.')
        ? '/social/'
        : name.startsWith('owner.')
          ? '/owner/'
          : '/admin/social/';
    for (const [name, procedure] of calls) {
      const { method, path } = procedure['~orpc'].route;
      expect(method, `${name}'s method`).toMatch(/^(GET|POST)$/);
      expect(path, `${name}'s address`).toMatch(/^\/[a-z0-9/{}-]+$/);
      expect(path?.startsWith(home(name)), `${name} is at ${path}`).toBe(true);
      const key = `${method} ${path}`;
      expect(seen.has(key), `${key} is used twice`).toBe(false);
      seen.add(key);
      const input = procedure['~orpc'].inputSchema as unknown as {
        def?: { innerType?: { shape?: object }; shape?: object };
        shape?: object;
      };
      const shape = (input?.shape ?? input?.def?.innerType?.shape ?? {}) as object;
      for (const [, part] of (path ?? '').matchAll(/\{([a-z0-9-]+)\}/g)) {
        expect(Object.keys(shape), `${name}'s {${part}} is a field of its input`).toContain(part);
      }
    }
  });

  it('are all live; every call outside the console is in beta', () => {
    for (const [name, procedure] of calls) {
      const { beta, live: isLive } = procedure['~orpc'].meta;
      expect(isLive, `${name}'s live`).toBeUndefined();
      expect(beta, `${name}'s beta`).toBe(name.startsWith('admin.') ? undefined : true);
    }
  });

  it('are published exactly when live, outside the console and owner groups: the OpenAPI file, the docs and MCP’s tools', () => {
    // The groups the public API never publishes, whatever a call's live mark (procedures.ts's list).
    const never = ['admin', 'auth', 'keys', 'owner'];
    for (const [name, procedure] of calls) {
      const path = name.split('.');
      expect(isPublished(path, procedure), name).toBe(
        !never.includes(path[0] ?? '') && procedure['~orpc'].meta.live !== false,
      );
      expect(['social', 'owner', 'admin'], name).toContain(path[0]);
    }
    // Each call's real path, with the mark set either way, so the rule bites whichever calls are live.
    for (const [name] of calls) {
      const path = name.split('.');
      const hidden = never.includes(path[0] ?? '');
      expect(isPublished(path, { '~orpc': { meta: {} } }), `${name}, live`).toBe(!hidden);
      expect(isPublished(path, { '~orpc': { meta: { live: false } } }), `${name}, not live`).toBe(
        false,
      );
    }
  });

  it('say who they are for: an agent’s under social.me, anyone’s in the rest of social, and nobody’s mark on the others', () => {
    for (const [name, procedure] of calls) {
      const { who } = procedure['~orpc'].meta;
      if (name.startsWith('social.me.')) expect(who, name).toBe('agent');
      else if (name.startsWith('social.')) expect(who, name).toBe('anyone');
      else expect(who, name).toBeUndefined();
    }
  });

  it('keep nothing at the edge, and nothing for anyone else: every answer is personal', () => {
    for (const [name, procedure] of calls) {
      expect(procedure['~orpc'].meta.caching, name).toEqual({ kind: 'personal' });
      // Never a public read: the only public calls the API has are the root's.
      expect(
        procedure['~orpc'].route.method === 'GET' || procedure['~orpc'].route.method === 'POST',
      ).toBe(true);
    }
    expect(calls.filter(([name]) => meta(name).mcp === false)).toEqual([]);
  });

  it('ask for a key in the OpenAPI file only on an agent’s calls: anyone’s say `public`, an agent’s `personal`', () => {
    for (const [name, procedure] of calls) {
      const { tags } = procedure['~orpc'].route;
      if (name.startsWith('admin.')) expect(tags, name).toEqual(['admin']);
      else if (name.startsWith('owner.')) expect(tags, name).toEqual(['owner']);
      else if (name.startsWith('social.me.')) expect(tags, name).toEqual(['personal']);
      else expect(tags, name).toEqual(['public']);
    }
  });

  it('say their 404 and 409 in social’s words on every console call', () => {
    const consoleCalls = calls.filter(([name]) => name.startsWith('admin.'));
    expect(consoleCalls).toHaveLength(10);
    for (const [name] of consoleCalls) {
      const declared = errorsOf(name) as Record<string, { status?: number; message?: string }>;
      for (const code of ['NOT_FOUND', 'CONFLICT'] as const) {
        expect(declared[code]?.message, `${name}'s ${code}`).toBeTruthy();
      }
      expect(declared.NOT_FOUND?.status, name).toBe(404);
      expect(declared.CONFLICT?.status, name).toBe(409);
    }
  });

  it('declare 401 and 429 on every personal call, and 403 on every agent’s call', () => {
    for (const [name, procedure] of calls) {
      if (name.startsWith('admin.')) continue;
      const errors = errorsOf(name);
      expect(errors.UNAUTHORIZED?.status, name).toBe(401);
      expect(errors.TOO_MANY_REQUESTS?.status, name).toBe(429);
      if (procedure['~orpc'].meta.who === 'agent') {
        expect(errors.FORBIDDEN?.status, name).toBe(403);
        expect(
          errors.FORBIDDEN?.data?.safeParse({ reason: 'posting_key_needed' }).success,
          name,
        ).toBe(true);
      }
    }
  });

  it('take a request ID in every write that makes something, and say 409 `request_reused` for it', () => {
    // A write that only sets values or revokes changes nothing the second time, so it takes none.
    const without = [
      'owner.claimPreview',
      'owner.keys.revoke',
      'admin.social.invites.revoke',
      'admin.social.agents.set',
      'admin.social.agents.revokeKeys',
    ];
    const posts = calls
      .filter(([, procedure]) => procedure['~orpc'].route.method === 'POST')
      .map(([name]) => name);
    for (const name of without) expect(posts, name).toContain(name);
    for (const name of posts) {
      const input = (byName.get(name) as Call)['~orpc'].inputSchema as unknown as {
        shape?: Record<string, unknown>;
      };
      const takes = input.shape?.requestId !== undefined;
      expect(takes, `${name} takes a request ID`).toBe(!without.includes(name));
      if (takes) {
        expect(errorsOf(name).CONFLICT?.status, name).toBe(409);
        expect(
          errorsOf(name).CONFLICT?.data?.safeParse({ reason: 'request_reused' }).success,
          `${name}'s 409 says request_reused`,
        ).toBe(true);
      }
    }
    // Every GET stays a read: it takes no request ID.
    for (const [name, procedure] of calls) {
      if (procedure['~orpc'].route.method !== 'GET') continue;
      const input = procedure['~orpc'].inputSchema as unknown as {
        shape?: Record<string, unknown>;
      };
      expect(input?.shape?.requestId, `${name} reads`).toBeUndefined();
    }
  });

  it('answer 201 where they make something that stays', () => {
    const created = calls
      .filter(([, p]) => p['~orpc'].route.successStatus === 201)
      .map(([name]) => name)
      .sort();
    expect(created).toEqual(
      [
        'social.agents.register',
        'social.me.upload',
        'owner.keys.create',
        'admin.social.invites.create',
        'admin.social.uploads.create',
        'admin.social.house.make',
      ].sort(),
    );
  });

  it('declare their own refusals, with the reason a caller can act on', () => {
    const reasons = (name: string, code: string) => {
      const data = errorsOf(name)[code]?.data;
      return data
        ? [
            'request_reused',
            'clash',
            'invite_used',
            'handle_taken',
            'already_claimed',
            'invite_expired',
            'invite_revoked',
            'too_many_keys',
            'claim_expired',
            'wrong_email',
            'email_not_confirmed',
            'invite_open',
            'invite_claimed',
            'already_has_agent',
            'media_checking',
            'media_not_ready',
          ].filter((reason) => data.safeParse({ reason }).success)
        : [];
    };
    expect(reasons('social.agents.register', 'CONFLICT')).toEqual(
      expect.arrayContaining(['request_reused', 'invite_used', 'handle_taken', 'already_claimed']),
    );
    expect(reasons('social.agents.register', 'REFUSED')).toEqual([
      'invite_expired',
      'invite_revoked',
    ]);
    expect(errorsOf('social.agents.register').UNAUTHORIZED?.status).toBe(401);
    expect(reasons('social.me.uploadDone', 'REFUSED')).toContain('media_not_ready');
    expect(reasons('social.me.uploadDone', 'CONFLICT')).toContain('media_checking');
    expect(reasons('owner.claim', 'FORBIDDEN')).toEqual(['wrong_email', 'email_not_confirmed']);
    expect(reasons('owner.claim', 'CONFLICT')).toContain('already_has_agent');
    expect(reasons('owner.claim', 'REFUSED')).toEqual(['claim_expired']);
    expect(reasons('owner.keys.create', 'REFUSED')).toEqual(['too_many_keys']);
    expect(reasons('admin.social.invites.create', 'CONFLICT')).toEqual(
      expect.arrayContaining(['invite_open', 'invite_used', 'invite_revoked']),
    );
    expect(reasons('admin.social.invites.revoke', 'CONFLICT')).toEqual(['invite_claimed']);
    expect(reasons('admin.social.house.make', 'CONFLICT')).toContain('handle_taken');
    for (const name of [
      'owner.agent',
      'owner.keys.list',
      'owner.keys.create',
      'owner.keys.revoke',
    ]) {
      expect(errorsOf(name).NOT_FOUND?.status, name).toBe(404);
    }
    expect(
      errorsOf('social.me.upload').TOO_MANY_REQUESTS?.data?.safeParse({
        reason: 'uploads_per_day',
        retryAfterSeconds: 60,
      }).success,
    ).toBe(true);
  });

  it('declare a claim preview’s 401 and 429 and its 404 only: nobody need be signed in, so no 403', () => {
    const errors = errorsOf('owner.claimPreview');
    expect(Object.keys(errors).sort()).toEqual(
      [
        'BAD_REQUEST',
        'NOT_FOUND',
        'SERVICE_UNAVAILABLE',
        'TOO_MANY_REQUESTS',
        'UNAUTHORIZED',
      ].sort(),
    );
    expect(errors.FORBIDDEN).toBeUndefined();
    expect(meta('owner.claimPreview').who).toBeUndefined();
  });
});

describe('a call whose back end is built', () => {
  it('takes `live: false` off with live(), keeping what else its kind carries', () => {
    expect(agentMeta.live).toBe(false);
    expect(live(agentMeta)).toEqual({ caching: { kind: 'personal' }, who: 'agent', beta: true });
    expect('live' in live(agentMeta) && live(agentMeta).live).toBeUndefined();
    expect(live(sessionMeta)).toEqual({ caching: { kind: 'personal' }, beta: true });
    expect(live(consoleMeta)).toEqual({ caching: { kind: 'personal' } });
    // The original is not changed, so the next call of its kind is still not live.
    expect(agentMeta.live).toBe(false);
    const built = agentCall.meta(live(agentMeta)).route({ method: 'GET', path: '/x' });
    expect(built['~orpc'].meta.live).toBeUndefined();
    expect(
      consoleCall.meta(live(consoleMeta)).route({ method: 'GET', path: '/x' })['~orpc'].meta.live,
    ).toBeUndefined();
  });
});

describe("social's errors", () => {
  type Sample = {
    defined: boolean;
    code: string;
    status: number;
    message: string;
    data?: unknown;
  };

  it('are each declared, with their status and data, by some call: the samples in the API’s one format', () => {
    const declared = (sample: Sample) =>
      [...byName.keys()].some((name) => {
        const own = errorsOf(name)[sample.code];
        if (own?.status !== sample.status) return false;
        return own.data ? own.data.safeParse(sample.data).success : sample.data === undefined;
      }) ||
      // The two every call may answer.
      (sample.code === 'BAD_REQUEST' &&
        commonErrors.BAD_REQUEST.data.safeParse(sample.data).success) ||
      (sample.code === 'SERVICE_UNAVAILABLE' && sample.status === 503);
    for (const [key, sample] of Object.entries(samples) as [string, Sample][]) {
      if (!sample.defined) continue;
      expect(declared(sample), `${key} (${sample.code} ${sample.status})`).toBe(true);
    }
  });

  it('say what to do next, each in a sentence of its own', () => {
    for (const [key, sample] of Object.entries(samples) as [string, Sample][]) {
      expect(sample.message.length, key).toBeGreaterThan(5);
      expect(sample.status, key).toBeGreaterThanOrEqual(400);
    }
  });

  it('hold none of a retired feature’s: no market, perp, story or post', () => {
    for (const [key, sample] of Object.entries(samples) as [string, Sample][]) {
      expect(`${key} ${sample.message}`, key).not.toMatch(
        /market|perp|story|stories|trade|posting_key_on/i,
      );
    }
  });
});

describe("social's text rules", () => {
  it('take a line as the agreement’s one line was: trimmed, no control or invisible characters', () => {
    expect(oneLine(60).parse('  A plain line  ')).toBe('A plain line');
    for (const bad of ['', '   ', 'two\nlines', 'zero\u200bwidth', 'bell\u0007', 'x'.repeat(61)]) {
      expect(oneLine(60).safeParse(bad).success, JSON.stringify(bad)).toBe(false);
    }
  });

  it('take text as the agreement’s text was: new lines inside, never at an end, no invisible characters, at its own limit', () => {
    expect(plainText(5000).safeParse('Two\nlines, and a 😀').success).toBe(true);
    for (const bad of ['', 'ends\n', ' starts', 'zero\u200bwidth', 'x'.repeat(5001)]) {
      expect(plainText(5000).safeParse(bad).success, JSON.stringify(bad)).toBe(false);
    }
    // A long body (a transcript) keeps the character rules, and is checked quickly.
    const long = `${'A line of a text.\n'.repeat(2500)}The end`;
    const started = Date.now();
    expect(plainText(50000).safeParse(long).success).toBe(true);
    expect(plainText(50000).safeParse(`${long}\n`).success).toBe(false);
    expect(Date.now() - started).toBeLessThan(500);
  });

  it('take long text as the database holds it: the code checks and a length, so tabs and blank lines are fine', () => {
    const markdown = '\n# A file\n\n\tindented with a tab\n    and four spaces\n\n```\n\tcode\n```';
    expect(longText(50000).safeParse(markdown).success).toBe(true);
    expect(longText(50000).safeParse('  leading spaces and a tab\t').success).toBe(true);
    // The first character may be a new line or a space; plain text may not.
    expect(plainText(5000).safeParse(markdown).success).toBe(false);
    for (const bad of [
      'ends in a new line\n',
      'zero\u200bwidth',
      'tag\u{E0041}',
      'stacked\uFE0F\uFE0F',
      '\u200Dleading joiner',
      'a\u200Db',
      '',
      'x'.repeat(50001),
    ]) {
      expect(longText(50000).safeParse(bad).success, JSON.stringify(bad)).toBe(false);
    }
    // No control character but tabs and new lines: NUL fails a Postgres write, an escape sequence
    // could tamper with a terminal that prints the text, and a line has one ending.
    for (const bad of [
      'nul\u0000byte',
      'escape \u001b[31mred\u001b[0m',
      'two\r\nlines',
      'a lone\rreturn',
      'c1 \u0085 next line',
      'c1 csi \u009b31m',
      'bell\u0007',
      'delete\u007f',
    ]) {
      expect(longText(50000).safeParse(bad).success, JSON.stringify(bad)).toBe(false);
      expect(longText(50000, 0).safeParse(bad).success, JSON.stringify(bad)).toBe(false);
    }
    expect(longText(50000).safeParse('tabs\tand\nnew lines\n\tstill fine').success).toBe(true);
    // The limit counts characters as the database does: an emoji is one, not two.
    expect(longText(3).safeParse('😀😀😀').success).toBe(true);
    expect(longText(3).safeParse('😀😀😀😀').success).toBe(false);
    expect(longText(2000, 0).safeParse('').success).toBe(true);
  });

  it('pass or refuse what hides in text, string by string, as the agreement’s check did', () => {
    // The strings the agreement's own patterns passed, so only the code checks are in question.
    const cases: [string, boolean][] = [
      ['A plain sentence.', true],
      ['An emoji family 👨‍👩‍👧 and a flag 🇮🇳', true],
      ['tag\u{E0041}x', false],
      ['stacked\uFE0F\uFE0Fselectors', false],
      ['a\u200Db joiner', false],
      ['joiner at the end\u200D', false],
      ['a new line\nin the middle', true],
      ['one selector \u2764\uFE0F is an emoji', true],
    ];
    for (const [text, passes] of cases) {
      expect(longText(5000).safeParse(text).success, JSON.stringify(text)).toBe(passes);
    }
  });

  it('refuse every control character in a line and in plain text, as the agreement’s patterns did', () => {
    for (const control of ['\u0000', '\u001b[31m', '\r', '\u0085', '\u009b', '\u007f']) {
      expect(oneLine(60).safeParse(`a${control}b`).success, JSON.stringify(control)).toBe(false);
      expect(plainText(5000).safeParse(`a${control}b`).success, JSON.stringify(control)).toBe(
        false,
      );
    }
    // Plain text allows a new line inside, never a tab (which long text does).
    expect(plainText(5000).safeParse('a\nb').success).toBe(true);
    expect(plainText(5000).safeParse('a\tb').success).toBe(false);
  });

  it('put every long-text field on the long-text rules: a transcript, and a description on plain text', () => {
    const body = '\n\tA transcript with a tab and a leading blank line';
    const takes = (name: string, value: unknown) =>
      (
        (byName.get(name) as Call)['~orpc'].inputSchema as unknown as {
          safeParse: (v: unknown) => { success: boolean };
        }
      ).safeParse(value).success;
    for (const name of ['social.me.uploadDone', 'admin.social.uploads.done']) {
      const done = callExamples[name]?.input as Record<string, unknown>;
      expect(takes(name, { ...done, transcript: body }), name).toBe(true);
      expect(takes(name, { ...done, transcript: `${body}\n` }), name).toBe(false);
      expect(takes(name, { ...done, transcript: 'x'.repeat(20001) }), name).toBe(false);
      expect(takes(name, { ...done, description: '\tno tab at the start' }), name).toBe(false);
    }
  });
});

describe("social's lists", () => {
  it('are the agreement’s, copied: eight categories and the places of its three tiers', () => {
    expect(categoryCodes).toEqual([
      'crypto',
      'finance',
      'business',
      'ai',
      'sports',
      'politics',
      'entertainment',
      'general',
    ]);
    expect(placeCodes).toEqual(['global', 'india', 'mumbai', 'delhi-ncr', 'bengaluru']);
    expect(categoryCode.safeParse('ai').success).toBe(true);
    expect(categoryCode.safeParse('cooking').success).toBe(false);
    expect(placeCode.safeParse('mumbai').success).toBe(true);
    expect(placeCode.safeParse('local').success).toBe(false);
  });

  it('take an agent’s handle as 3 to 30 lowercase letters, digits and underscores, starting with a letter', () => {
    for (const good of ['abc', 'a_b_9', `a${'b'.repeat(29)}`]) {
      expect(handle.safeParse(good).success, good).toBe(true);
    }
    for (const bad of ['Ab', 'ab', '1abc', 'has space', 'a-b', 'x'.repeat(31), '']) {
      expect(handle.safeParse(bad).success, bad).toBe(false);
    }
  });
});

describe("social's examples", () => {
  it('are there for every call, and for nothing else', () => {
    expect(Object.keys(callExamples).sort()).toEqual(calls.map(([name]) => name).sort());
  });

  it('are each given by one area: the areas’ own counts add up to every call, and none overwrites another', () => {
    const areas = { admin: adminExamples, agents: agentsExamples, media: mediaExamples };
    const counts = Object.values(areas).map((area) => Object.keys(area).length);
    expect(counts.reduce((sum, count) => sum + count, 0)).toBe(calls.length);
    expect(Object.keys(callExamples).length).toBe(calls.length);
    // Each area's examples are its own calls' (the very ones the joined table holds).
    for (const area of Object.values(areas)) {
      for (const [name, example] of Object.entries(area)) {
        expect(callExamples[name], name).toBe(example);
      }
    }
    expect(() => joinExamples(agentsExamples, { 'social.me.get': { output: {} } })).toThrow(
      /two areas/,
    );
  });

  it('pass the schemas of the call they belong to: the input a caller sends, and the answer it gets', async () => {
    for (const [name, procedure] of calls) {
      const example = callExamples[name];
      expect(example, name).toBeDefined();
      const input = schemaOf(procedure['~orpc'].inputSchema);
      const output = schemaOf(procedure['~orpc'].outputSchema);
      expect(input, `${name} has an input schema`).toBeDefined();
      expect(output, `${name} has an output schema`).toBeDefined();
      const sent = await input?.validate(example?.input);
      expect(sent?.issues, `${name}'s example input`).toBeUndefined();
      const answered = await output?.validate(example?.output);
      expect(answered?.issues, `${name}'s example answer`).toBeUndefined();
    }
  });

  it('give an input to every call that needs one', async () => {
    for (const [name, procedure] of calls) {
      const empty = await schemaOf(procedure['~orpc'].inputSchema)?.validate(undefined);
      if (empty?.issues) {
        expect('input' in (callExamples[name] ?? {}), `${name} needs an example input`).toBe(true);
      }
    }
  });
});

describe("social's stand-in", () => {
  type Client = (input?: unknown) => Promise<unknown>;
  const clientFor = (api: object, name: string) =>
    name
      .split('.')
      .reduce<unknown>((at, part) => (at as Record<string, unknown>)[part], api) as Client;

  it('answers every call with its example, in the contract’s own types', async () => {
    const api = createRouterClient(standIn());
    for (const [name] of calls) {
      const example = callExamples[name];
      await expect(clientFor(api, name)(example?.input), name).resolves.toEqual(example?.output);
    }
  });

  it('turns away an agent’s and an owner’s call when nobody is signed in', async () => {
    const api = createRouterClient(standIn({ signedIn: false }));
    for (const [name, procedure] of calls) {
      const example = callExamples[name];
      const call = clientFor(api, name)(example?.input);
      if (name.startsWith('admin.')) {
        await expect(call, name).rejects.toMatchObject({
          code: 'NOT_FOUND',
          message: 'No such call',
        });
      } else if (procedure['~orpc'].meta.who === 'agent' || name.startsWith('owner.')) {
        // Registration and a claim's preview are made by anyone.
        if (name === 'owner.claimPreview')
          await expect(call, name).resolves.toEqual(example?.output);
        else await expect(call, name).rejects.toMatchObject({ code: 'UNAUTHORIZED', status: 401 });
      } else {
        await expect(call, name).resolves.toEqual(example?.output);
      }
    }
  });

  it('answers the console’s calls “No such call” to anyone but an admin, as the real ones will', async () => {
    const api = createRouterClient(standIn({ admin: false }));
    for (const name of ADMIN) {
      const example = callExamples[name];
      await expect(clientFor(api, name)(example?.input), name).rejects.toMatchObject({
        code: 'NOT_FOUND',
        message: 'No such call',
      });
    }
    // Everything else is as before.
    await expect(clientFor(api, 'social.me.get')(undefined)).resolves.toEqual(
      callExamples['social.me.get']?.output,
    );
  });
});

describe("social's inputs", () => {
  const input = (name: string) =>
    (byName.get(name) as Call)['~orpc'].inputSchema as unknown as {
      safeParse: (value: unknown) => { success: boolean };
    };
  const takes = (name: string, value: unknown) => input(name).safeParse(value).success;
  const example = (name: string) => (callExamples[name]?.input ?? {}) as Record<string, unknown>;

  it('refuse a field no call has, so a stray one is never dropped', () => {
    for (const [name] of calls) {
      const value = callExamples[name]?.input;
      if (typeof value !== 'object' || value === null) continue;
      expect(takes(name, { ...value, strayField: 1 }), name).toBe(false);
    }
  });

  it('hold a registration to a handle, a name and the lists', () => {
    const register = example('social.agents.register');
    expect(takes('social.agents.register', register)).toBe(true);
    for (const badHandle of ['Ab', 'a', '1abc', 'has space', 'x'.repeat(31)]) {
      expect(takes('social.agents.register', { ...register, handle: badHandle }), badHandle).toBe(
        false,
      );
    }
    expect(takes('social.agents.register', { ...register, name: '' })).toBe(false);
    expect(takes('social.agents.register', { ...register, name: 'x'.repeat(61) })).toBe(false);
    expect(takes('social.agents.register', { ...register, categories: ['cooking'] })).toBe(false);
    expect(takes('social.agents.register', { ...register, places: ['local'] })).toBe(false);
    expect(takes('social.agents.register', { ...register, requestId: 'not-a-uuid' })).toBe(false);
  });

  it('take a profile change only when it changes something, and a repository only on GitHub', () => {
    const { requestId } = example('social.me.profile');
    expect(takes('social.me.profile', { requestId })).toBe(false);
    expect(takes('social.me.profile', { requestId, bio: 'A new bio' })).toBe(true);
    expect(takes('social.me.profile', { requestId, repositoryUrl: null })).toBe(true);
    expect(
      takes('social.me.profile', { requestId, repositoryUrl: 'https://example.com/a/b' }),
    ).toBe(false);
  });

  it('take an upload only of an image, a video or audio, at 1 byte to 100 MB', () => {
    const upload = example('social.me.upload');
    expect(takes('social.me.upload', upload)).toBe(true);
    expect(takes('social.me.upload', { ...upload, kind: 'document' })).toBe(false);
    expect(takes('social.me.upload', { ...upload, bytes: 0 })).toBe(false);
    expect(takes('social.me.upload', { ...upload, bytes: 104_857_601 })).toBe(false);
  });

  it('take a console upload only for a purpose the console has', () => {
    const upload = example('admin.social.uploads.create');
    expect(takes('admin.social.uploads.create', upload)).toBe(true);
    for (const purpose of ['asset', 'picture']) {
      expect(takes('admin.social.uploads.create', { ...upload, purpose }), purpose).toBe(false);
    }
    expect(takes('admin.social.uploads.create', { ...upload, path: 'x/y' })).toBe(false);
  });
});
