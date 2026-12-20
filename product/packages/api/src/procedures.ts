import { type ContractProcedure, isContractProcedure } from '@orpc/contract';
import type { Meta } from './contract.ts';

type AnyProcedure = ContractProcedure<never, never, never, Meta>;

/**
 * Every call in a contract, the nested ones too (the console's are under `admin.social`), by its
 * dotted name, such as `admin.social.invites.create`. For the tests that hold every call to the
 * contract's rules.
 */
export function procedures(router: object, prefix = ''): [string, AnyProcedure][] {
  return Object.entries(router).flatMap(([name, value]) => {
    const path = prefix ? `${prefix}.${name}` : name;
    if (isContractProcedure(value)) return [[path, value as unknown as AnyProcedure]];
    if (typeof value === 'object' && value !== null) return procedures(value, path);
    return [];
  });
}

/**
 * The calls the public API doesn't publish: the console's (admin), the app's sign-in (auth), the
 * keys' own, which need a signed-in person on the website or in the app, and social's calls for
 * one's own agent (owner), which are made in the app and on the website only.
 */
const UNPUBLISHED = new Set(['admin', 'auth', 'keys', 'owner']);

/** What `isPublished` reads of a call: its meta (the `~orpc` of oRPC's contract procedures). */
type HasMeta = { readonly '~orpc': { readonly meta: Partial<Meta> } };

/**
 * Whether a call is published: in the public API's OpenAPI file, the docs and the MCP server's tools.
 * The one switch for all three. Not the groups above, and not a call in the contract whose back end
 * isn't built yet (`live: false`).
 */
export function isPublished(path: readonly string[], procedure: HasMeta): boolean {
  return !UNPUBLISHED.has(path[0] ?? '') && procedure['~orpc'].meta.live !== false;
}

/**
 * Whether a call (by its path, `['social', 'me', 'profile']`) is one of social's: everything under
 * `social` and `owner`, and the console's `admin.social`. The website answers each of them "No such
 * call" where social is off (production, until launch), and a call of the others never.
 */
export function isSocialCall(path: readonly string[]): boolean {
  const [group, next] = path;
  return group === 'social' || group === 'owner' || (group === 'admin' && next === 'social');
}

/**
 * Whether a call (by its path, `['identity', 'accounts', 'create']`) is one of identity's: everything under `identity`.
 * The website answers each of them "No such call" where identity is off (production, until launch).
 */
export function isIdentityCall(path: readonly string[]): boolean {
  return path[0] === 'identity';
}
