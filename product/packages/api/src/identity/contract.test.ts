import { createRouterClient } from '@orpc/server';
import { describe, expect, it } from 'vitest';
import { contract } from '../contract.ts';
import { isIdentityCall, isPublished, procedures } from '../procedures.ts';
import { standIn } from '../stand-in.ts';
import {
  accountRefusals,
  addElementInput,
  createAccountInput,
  displayName,
  elementKind,
  elementRefusals,
  formElement,
  pageList,
  pageRead,
  pageReadInput,
  publicPage,
  publishInput,
  setShownInput,
  updateAccountInput,
} from './contract.ts';
import { identityExamples } from './examples.ts';

/**
 * Identity's calls (design, test T10): each is a signed-in POST, in beta and never an MCP tool; every write takes a request
 * ID; every call has an example that its own schemas accept; a display name is counted as the database counts it; and an
 * element is added only as for you or for visitors.
 */

const calls = procedures(contract).filter(([name]) => isIdentityCall(name.split('.')));
const names = calls.map(([name]) => name).sort();
/** The five writes: signed-in POSTs. */
const NAMES = [
  'identity.accounts.create',
  'identity.accounts.update',
  'identity.elements.add',
  'identity.elements.setShown',
  'identity.pages.publish',
];
/** The two public reads (P1.5). */
const READS = ['identity.pages.get', 'identity.pages.list'];
const writes = calls.filter(([name]) => NAMES.includes(name));
const reads = calls.filter(([name]) => READS.includes(name));

type Entry = (typeof calls)[number][1];
type Standard = {
  validate: (value: unknown) => Promise<{ issues?: unknown }> | { issues?: unknown };
};
const schemaOf = (schema: unknown) =>
  (schema as { '~standard': Standard } | undefined)?.['~standard'];
/** The names of an object schema's fields, through an `.optional()`. */
const fieldsOf = (schema: unknown): string[] => {
  const at = (schema as { unwrap?: () => unknown }).unwrap?.() ?? schema;
  return Object.keys((at as { shape: Record<string, unknown> }).shape);
};
const orpc = (name: string): Entry['~orpc'] => {
  const found = calls.find(([called]) => called === name)?.[1];
  if (!found) throw new Error(`No call ${name}`);
  return found['~orpc'];
};

describe('identity’s calls', () => {
  it('are exactly these seven: the five writes and the two public reads', () => {
    expect(names).toEqual([...NAMES, ...READS].sort());
  });

  it('are, apart from the writes’ five, only the two reads', () => {
    expect(writes.map(([name]) => name).sort()).toEqual([...NAMES].sort());
    expect(reads.map(([name]) => name).sort()).toEqual(READS);
  });

  it('are each a POST at a clean address of their own under /identity, whose {parts} are fields of the input', () => {
    const seen = new Set<string>();
    for (const [name] of writes) {
      const { method, path = '' } = orpc(name).route;
      expect(method, name).toBe('POST');
      expect(path, name).toMatch(/^\/identity\/[a-z0-9/{}-]+$/);
      expect(seen.has(`${method} ${path}`), `${path} is used twice`).toBe(false);
      seen.add(`${method} ${path}`);
      const fields = Object.keys(
        (orpc(name).inputSchema as unknown as { shape: Record<string, unknown> }).shape,
      );
      for (const part of path.match(/\{(\w+)\}/g) ?? []) {
        expect(fields, `${name}: ${part}`).toContain(part.slice(1, -1));
      }
    }
  });

  it('are all in beta, never an MCP tool, live, and kept by no one', () => {
    for (const [name] of writes) {
      expect(orpc(name).meta, name).toEqual({
        caching: { kind: 'personal' },
        beta: true,
        mcp: false,
      });
    }
  });

  it('are published (the OpenAPI file and the docs): live, and not in a group the API keeps back', () => {
    for (const [name, procedure] of calls) {
      expect(isPublished(name.split('.'), procedure), name).toBe(true);
    }
  });

  it('are the root contract’s own: made once, the very same objects', () => {
    expect(contract.identity.accounts.create).toBe(
      calls.find(([name]) => name === 'identity.accounts.create')?.[1],
    );
  });

  it('answer 201 where they make something that stays: an account, an element', () => {
    for (const [name] of calls) {
      const made = name === 'identity.accounts.create' || name === 'identity.elements.add';
      expect(orpc(name).route.successStatus ?? 200, name).toBe(made ? 201 : 200);
    }
  });

  it('declare 401, 403 (a key or a role), 429 and the common errors on every call', () => {
    for (const [name] of writes) {
      const errors = orpc(name).errorMap as Record<
        string,
        { status?: number; data?: { safeParse: (value: unknown) => { success: boolean } } }
      >;
      expect(errors.UNAUTHORIZED?.status, name).toBe(401);
      expect(errors.FORBIDDEN?.status, name).toBe(403);
      expect(errors.FORBIDDEN?.data?.safeParse({ reason: 'key' }).success, name).toBe(true);
      expect(errors.FORBIDDEN?.data?.safeParse({ reason: 'role' }).success, name).toBe(true);
      expect(errors.FORBIDDEN?.data?.safeParse({ reason: 'other' }).success, name).toBe(false);
      expect(errors.TOO_MANY_REQUESTS?.status, name).toBe(429);
      expect(errors.BAD_REQUEST?.status, name).toBe(400);
      expect(errors.SERVICE_UNAVAILABLE?.status, name).toBe(503);
    }
  });

  it('say 409 `request_reused` and the others’ own reasons', () => {
    for (const [name] of writes) {
      const errors = orpc(name).errorMap as Record<
        string,
        { status?: number; data?: { safeParse: (value: unknown) => { success: boolean } } }
      >;
      expect(errors.CONFLICT?.status, name).toBe(409);
      expect(errors.CONFLICT?.data?.safeParse({ reason: 'request_reused' }).success, name).toBe(
        true,
      );
    }
    const reasons = (name: string, code: string, reason: string) =>
      (
        orpc(name).errorMap as Record<
          string,
          { data?: { safeParse: (value: unknown) => { success: boolean } } }
        >
      )[code]?.data?.safeParse({ reason }).success;
    expect(reasons('identity.accounts.create', 'CONFLICT', 'username_taken')).toBe(true);
    expect(reasons('identity.pages.publish', 'CONFLICT', 'stale_draft')).toBe(true);
    for (const reason of accountRefusals) {
      expect(reasons('identity.accounts.create', 'REFUSED', reason), reason).toBe(true);
    }
    for (const reason of elementRefusals) {
      expect(reasons('identity.elements.add', 'REFUSED', reason), reason).toBe(true);
    }
    expect(reasons('identity.pages.publish', 'REFUSED', 'page_too_big')).toBe(true);
  });

  it('say 404 where they name something that may not exist', () => {
    for (const name of NAMES.filter((one) => one !== 'identity.accounts.create')) {
      const errors = orpc(name).errorMap as Record<string, { status?: number }>;
      expect(errors.NOT_FOUND?.status, name).toBe(404);
    }
  });

  it('take a request ID in every write, and refuse a field no call has', () => {
    for (const [name] of writes) {
      const example = identityExamples[name as keyof typeof identityExamples].input;
      const schema = orpc(name).inputSchema as unknown as {
        safeParse: (value: unknown) => { success: boolean };
      };
      expect(schema.safeParse(example).success, name).toBe(true);
      const { requestId: _dropped, ...without } = example as Record<string, unknown>;
      expect(schema.safeParse(without).success, `${name} without its request ID`).toBe(false);
      expect(schema.safeParse({ ...example, extra: 1 }).success, `${name} with a stray field`).toBe(
        false,
      );
      expect(
        schema.safeParse({ ...example, requestId: 'not-a-uuid' }).success,
        `${name} with a bad request ID`,
      ).toBe(false);
    }
  });
});

describe('identity’s examples', () => {
  it('are there for every call, and for nothing else', () => {
    expect(Object.keys(identityExamples).sort()).toEqual([...NAMES, ...READS].sort());
  });

  it('pass the schemas of the call they belong to: the input a caller sends, and the answer it gets', async () => {
    for (const [name] of calls) {
      const example = identityExamples[name as keyof typeof identityExamples];
      const input = await schemaOf(orpc(name).inputSchema)?.validate(example.input);
      expect(input?.issues, `${name}'s input`).toBeUndefined();
      const output = await schemaOf(orpc(name).outputSchema)?.validate(example.output);
      expect(output?.issues, `${name}'s answer`).toBeUndefined();
    }
  });

  it('are answered by the stand-in, and turned away with “not signed in” when nobody is', async () => {
    const api = createRouterClient(standIn());
    const signedOut = createRouterClient(standIn({ signedIn: false }));
    await expect(
      api.identity.accounts.create(identityExamples['identity.accounts.create'].input),
    ).resolves.toEqual(identityExamples['identity.accounts.create'].output);
    await expect(
      api.identity.accounts.update(identityExamples['identity.accounts.update'].input),
    ).resolves.toEqual(identityExamples['identity.accounts.update'].output);
    await expect(
      api.identity.elements.add(identityExamples['identity.elements.add'].input),
    ).resolves.toEqual(identityExamples['identity.elements.add'].output);
    await expect(
      api.identity.elements.setShown(identityExamples['identity.elements.setShown'].input),
    ).resolves.toEqual(identityExamples['identity.elements.setShown'].output);
    await expect(
      api.identity.pages.publish(identityExamples['identity.pages.publish'].input),
    ).resolves.toEqual(identityExamples['identity.pages.publish'].output);
    await expect(
      signedOut.identity.pages.publish(identityExamples['identity.pages.publish'].input),
    ).rejects.toMatchObject({ code: 'UNAUTHORIZED', status: 401 });
  });

  it('are answered by the stand-in for the two reads, signed in or not', async () => {
    for (const api of [
      createRouterClient(standIn()),
      createRouterClient(standIn({ signedIn: false })),
    ]) {
      await expect(
        api.identity.pages.get(identityExamples['identity.pages.get'].input),
      ).resolves.toEqual(identityExamples['identity.pages.get'].output);
      await expect(
        api.identity.pages.list(identityExamples['identity.pages.list'].input),
      ).resolves.toEqual(identityExamples['identity.pages.list'].output);
    }
  });
});

describe('identity’s two public reads', () => {
  it('are each a GET, in beta, public with the page’s own hour and no stale window, and a tool (no `mcp` key)', () => {
    expect(orpc('identity.pages.get').meta).toEqual({
      caching: { kind: 'public', edgeSeconds: 3600, staleSeconds: 0, tags: ['identity:pages'] },
      beta: true,
    });
    expect(orpc('identity.pages.list').meta).toEqual({
      caching: { kind: 'public', edgeSeconds: 3600, staleSeconds: 0, tags: ['identity:directory'] },
      beta: true,
    });
    for (const [name] of reads) {
      expect(orpc(name).route.method, name).toBe('GET');
      expect(orpc(name).route.tags, name).toEqual(['public']);
      expect(orpc(name).route.successStatus ?? 200, name).toBe(200);
      expect('mcp' in orpc(name).meta, name).toBe(false);
    }
    expect(orpc('identity.pages.get').route.path).toBe('/identity/pages/{username}');
    expect(orpc('identity.pages.list').route.path).toBe('/identity/pages');
  });

  it('take no request ID and no key, and may answer only the common errors, and 404 for a page', () => {
    for (const [name] of reads) {
      const errors = orpc(name).errorMap as Record<string, { status?: number }>;
      expect(errors.BAD_REQUEST?.status, name).toBe(400);
      expect(errors.SERVICE_UNAVAILABLE?.status, name).toBe(503);
      expect(errors.UNAUTHORIZED, name).toBeUndefined();
      expect(errors.FORBIDDEN, name).toBeUndefined();
      expect(errors.TOO_MANY_REQUESTS, name).toBeUndefined();
      const fields = fieldsOf(orpc(name).inputSchema);
      expect(fields, name).not.toContain('requestId');
    }
    const notFound = (orpc('identity.pages.get').errorMap as Record<string, { status?: number }>)
      .NOT_FOUND;
    expect(notFound?.status).toBe(404);
    expect((orpc('identity.pages.list').errorMap as Record<string, unknown>).NOT_FOUND).toBe(
      undefined,
    );
  });

  it('take a username of 1 to 64 characters and a view’s link, and refuse a field they do not have', () => {
    const base = identityExamples['identity.pages.get'].input;
    expect(pageReadInput.safeParse(base).success).toBe(true);
    expect(pageReadInput.safeParse({ username: 'pim' }).success).toBe(true);
    expect(pageReadInput.safeParse({ username: '' }).success).toBe(false);
    expect(pageReadInput.safeParse({ username: 'a'.repeat(65) }).success).toBe(false);
    expect(pageReadInput.safeParse({ ...base, link: '' }).success).toBe(false);
    expect(pageReadInput.safeParse({ ...base, link: 'a'.repeat(65) }).success).toBe(false);
    expect(pageReadInput.safeParse({ ...base, extra: 1 }).success).toBe(false);
  });

  it('take the list’s page fields as every list does: a limit of 1 to 100 and a cursor, nothing else', () => {
    const input = orpc('identity.pages.list').inputSchema as unknown as {
      safeParse: (value: unknown) => { success: boolean };
    };
    expect(input.safeParse(undefined).success).toBe(true);
    expect(input.safeParse({ limit: '100', cursor: 'abc' }).success).toBe(true);
    expect(input.safeParse({ limit: '0' }).success).toBe(false);
    expect(input.safeParse({ limit: '101' }).success).toBe(false);
    expect(input.safeParse({ after: 'x' }).success).toBe(false);
  });

  it('answer shapes whose examples parse, with a padded answer refused of nothing it names', () => {
    const read = identityExamples['identity.pages.get'].output;
    expect(pageRead.safeParse(read).success).toBe(true);
    expect(pageRead.safeParse({ ...read, omitted: -1 }).success).toBe(false);
    expect(pageRead.safeParse({ ...read, noindex: 'no' }).success).toBe(false);
    expect(formElement.safeParse(read.elements[0]).success).toBe(true);
    expect(formElement.safeParse({ ...read.elements[0], links: [{ href: 'x' }] }).success).toBe(
      false,
    );
    const list = identityExamples['identity.pages.list'].output;
    expect(pageList.safeParse(list).success).toBe(true);
    expect(pageList.safeParse({ ...list, next: 5 }).success).toBe(false);
  });
});

describe('a display name', () => {
  it('is one line of 1 to 80 characters, counted as the database counts them: by code points', () => {
    expect(displayName.safeParse('A'.repeat(80)).success).toBe(true);
    expect(displayName.safeParse('A'.repeat(81)).success).toBe(false);
    // 80 emoji are 160 UTF-16 units: zod's own `.max(80)` would refuse them, and the database takes them.
    expect(displayName.safeParse('😀'.repeat(80)).success).toBe(true);
    expect(displayName.safeParse('😀'.repeat(81)).success).toBe(false);
    expect(displayName.safeParse('é'.repeat(80)).success).toBe(true);
  });

  it('is trimmed, and refuses an empty one, a new line and a control or invisible character', () => {
    expect(displayName.parse('  Pim  ')).toBe('Pim');
    for (const bad of ['', '   ', 'two\nlines', 'tab\there', 'bell\u0007', 'zero\u200bwidth']) {
      expect(displayName.safeParse(bad).success, JSON.stringify(bad)).toBe(false);
    }
  });

  it('is what an account is made with and what it is changed to', () => {
    const base = identityExamples['identity.accounts.create'].input;
    expect(createAccountInput.safeParse({ ...base, displayName: '😀'.repeat(80) }).success).toBe(
      true,
    );
    expect(createAccountInput.safeParse({ ...base, displayName: '😀'.repeat(81) }).success).toBe(
      false,
    );
    const change = identityExamples['identity.accounts.update'].input;
    expect(updateAccountInput.safeParse({ ...change, displayName: 'B'.repeat(81) }).success).toBe(
      false,
    );
  });

  it('is changed together with, or apart from, whether the account is listed, never with nothing', () => {
    const {
      displayName: _name,
      listed: _listed,
      ...ids
    } = identityExamples['identity.accounts.update'].input;
    expect(updateAccountInput.safeParse({ ...ids, listed: false }).success).toBe(true);
    expect(updateAccountInput.safeParse({ ...ids, displayName: 'New name' }).success).toBe(true);
    expect(updateAccountInput.safeParse(ids).success).toBe(false);
  });
});

describe('an account’s username', () => {
  const base = identityExamples['identity.accounts.create'].input;

  it('is 1 to 64 characters as it is sent; the website trims it and checks its shape', () => {
    expect(createAccountInput.safeParse({ ...base, username: 'a' }).success).toBe(true);
    expect(createAccountInput.safeParse({ ...base, username: 'a'.repeat(64) }).success).toBe(true);
    expect(createAccountInput.safeParse({ ...base, username: '' }).success).toBe(false);
    expect(createAccountInput.safeParse({ ...base, username: 'a'.repeat(65) }).success).toBe(false);
  });

  it('takes a person, a business or an organisation, and nothing else', () => {
    for (const kind of ['person', 'business', 'organisation']) {
      expect(createAccountInput.safeParse({ ...base, kind }).success, kind).toBe(true);
    }
    expect(createAccountInput.safeParse({ ...base, kind: 'company' }).success).toBe(false);
  });
});

describe('an element', () => {
  const base = identityExamples['identity.elements.add'].input;

  it('is added only as for you or for visitors: with_visitors is refused as a bad request', () => {
    expect(elementKind.options).toEqual(['for_you', 'for_visitors']);
    expect(addElementInput.safeParse({ ...base, kind: 'for_you' }).success).toBe(true);
    expect(addElementInput.safeParse({ ...base, kind: 'for_visitors' }).success).toBe(true);
    expect(addElementInput.safeParse({ ...base, kind: 'with_visitors' }).success).toBe(false);
  });

  it('takes its settings as an object, a version from 1 to 9,999 and its two optional places', () => {
    expect(addElementInput.safeParse({ ...base, settings: [] }).success).toBe(false);
    expect(addElementInput.safeParse({ ...base, settings: 'x' }).success).toBe(false);
    expect(addElementInput.safeParse({ ...base, version: 0 }).success).toBe(false);
    expect(addElementInput.safeParse({ ...base, version: 10_000 }).success).toBe(false);
    expect(addElementInput.safeParse({ ...base, version: 1.5 }).success).toBe(false);
    const { linkId: _link, ...noLink } = base;
    expect(addElementInput.safeParse(noLink).success).toBe(true);
    expect(addElementInput.safeParse({ ...noLink, beforeElementId: base.id }).success).toBe(true);
    expect(addElementInput.safeParse({ ...noLink, beforeElementId: 'x' }).success).toBe(false);
  });

  it('is shown or hidden with a true or false, and a page is published from a revision', () => {
    const shown = identityExamples['identity.elements.setShown'].input;
    expect(setShownInput.safeParse({ ...shown, shown: true }).success).toBe(true);
    expect(setShownInput.safeParse({ ...shown, shown: 'yes' }).success).toBe(false);
    const publish = identityExamples['identity.pages.publish'].input;
    expect(publishInput.safeParse({ ...publish, draftRevision: 0 }).success).toBe(true);
    expect(publishInput.safeParse({ ...publish, draftRevision: -1 }).success).toBe(false);
    expect(publishInput.safeParse({ ...publish, draftRevision: 1.5 }).success).toBe(false);
  });
});

describe('what a write tells visitors', () => {
  it('is one of three: updated, within an hour, or unchanged', () => {
    expect(publicPage.options).toEqual(['updated', 'within_an_hour', 'unchanged']);
  });
});
