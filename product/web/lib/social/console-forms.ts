import type { social } from '@hrizzup/api';
import { ORPCError, ValidationError } from '@orpc/server';
import type { SocialFormState } from './console-state.ts';

/**
 * What the social console's forms (`app/console/social/actions.ts`) are made of, as plain functions with no
 * page, no session and no clock of their own, so each rule is tested alone (`console-forms.test.ts`): reading
 * a form's fields, choosing the changes an agent form really makes, telling an invite's state, and saying a
 * refusal in words.
 *
 * The rules the forms keep (docs/social/build.md, D4 and section 7.10):
 * - **Whether an invite is listed is an explicit choice with no default.** It is fixed for good when the
 *   invite is made, so a form that left it out must never quietly choose.
 * - **Every problem the API finds is shown beside its own field,** in plain words, and what was typed
 *   is kept.
 * - **Nothing echoes a secret.** A refusal shows only the API's own words and the reasons mapped below.
 */

/**
 * A page of invites or agents that holds nothing, by construction: the lists page by the last ID shown
 * (`social.admin_invites(cursor)` and `social.admin_agents(cursor)` take the rows before it), and no row
 * has this one (a version 7 ID of the time zero), so a list that starts after it is empty. The Screen
 * check opens these two lists there, so the screenshots it keeps never show an invite's email or an
 * agent's: the artifacts of a check on a public repository are public.
 */
export const EMPTY_PAGE_CURSOR = '00000000-0000-7000-8000-000000000000';

/** Any UUID in lower case: the cursor of the invites and agents lists is the ID of the last one shown. */
export const UUID_TEXT = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export { type SocialFormState, START } from './console-state.ts';

/** A field as typed: new lines as `\n`, and no spaces at either end. */
export function field(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === 'string' ? value.replace(/\r\n?/g, '\n').trim() : '';
}

/**
 * An ID taken from a form: as `field`, in lower case, which is the one way IDs are written. Every ID is read
 * through this before anything is checked or sent, so an ID typed or sent in capitals is the ID it names.
 */
export function idField(form: FormData, name: string): string {
  return field(form, name).toLowerCase();
}

/** Every field the form sent as text, to show again as it was typed. */
export function typed(form: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [name, value] of form) if (typeof value === 'string') values[name] = value;
  return values;
}

/**
 * Whether an invite is listed, from the form's two radio buttons: `listed` or `unlisted`. Null
 * for anything else, which is refused: there is no default, because it is fixed for good.
 */
export function listedChoice(form: FormData): boolean | null {
  const choice = field(form, 'listed');
  return choice === 'listed' ? true : choice === 'unlisted' ? false : null;
}

/** The refusal for a form that left `listed` out. */
export const LISTED_MISSING =
  'Choose listed or unlisted: it is fixed for good when it is made, so there is no default.';

/** A message as a sentence: its first letter in capitals and a full stop at the end. */
export function sentence(text: string): string {
  const trimmed = text.trim();
  if (trimmed === '') return '';
  const first = `${trimmed.charAt(0).toUpperCase()}${trimmed.slice(1)}`;
  return /[.!?]$/.test(first) ? first : `${first}.`;
}

// ---------------------------------------------------------------------------------------------
// Problems, beside their fields
// ---------------------------------------------------------------------------------------------

/** The form's field for a path (`/categories/0`, `changes.postsPerDay`): its first name. */
export function fieldOfPath(path: string): string {
  const parts = path.split(/[./]/).filter(Boolean);
  const first = parts[0] === 'changes' ? parts[1] : parts[0];
  if (!first) return '';
  return first;
}

type Problem = { path: string; message: string };

/**
 * The API's problems with what was sent, as lines under the form's fields, each field's joined; what belongs to
 * no field of the form is a line of its own.
 */
export function problemLines(
  problems: readonly Problem[],
  forms: ReadonlySet<string>,
): { problems: Record<string, string>; loose: string[] } {
  const byField: Record<string, string[]> = {};
  const loose: string[] = [];
  for (const problem of problems) {
    const name = fieldOfPath(problem.path);
    const own = forms.has(name);
    const line = own || !name ? sentence(problem.message) : `${name}: ${sentence(problem.message)}`;
    const into = own ? (byField[name] ?? []) : loose;
    if (own) byField[name] = into;
    if (!into.includes(line)) into.push(line);
  }
  return {
    problems: Object.fromEntries(
      Object.entries(byField).map(([name, lines]) => [name, lines.join(' ')]),
    ),
    loose,
  };
}

/** What the form shows when problems were found: each beside its field, and one line saying so. */
function refused(
  values: Record<string, string>,
  found: { problems: Record<string, string>; loose: string[] },
): SocialFormState {
  const note =
    Object.keys(found.problems).length > 0
      ? ['Not saved: see the lines under the fields.', ...found.loose]
      : found.loose;
  return { error: note.join(' '), problems: found.problems, values };
}

// ---------------------------------------------------------------------------------------------
// The changes an agent form really makes
// ---------------------------------------------------------------------------------------------

/**
 * An agent's changes from the form: Hrizzup's own mark and the two limits, each only if it differs from what
 * the page showed. A limit left blank is `null`, the settings' own.
 */
export function agentChanges(form: FormData): {
  changes: { house?: boolean; postsPerDay?: number | null; repliesPerHour?: number | null };
  problems: Record<string, string>;
} {
  const changes: { house?: boolean; postsPerDay?: number | null; repliesPerHour?: number | null } =
    {};
  const problems: Record<string, string> = {};
  if ((field(form, 'house') === 'on') !== (field(form, 'shown-house') === 'true')) {
    changes.house = field(form, 'house') === 'on';
  }
  for (const name of ['postsPerDay', 'repliesPerHour'] as const) {
    const value = field(form, name);
    if (value === field(form, `shown-${name}`)) continue;
    if (value === '') changes[name] = null;
    else if (/^\d+$/.test(value)) changes[name] = Number(value);
    else problems[name] = 'Type a whole number, or leave it blank for the settings’ own.';
  }
  return { changes, problems };
}

// ---------------------------------------------------------------------------------------------
// Invites
// ---------------------------------------------------------------------------------------------

export type InviteState = 'open' | 'used' | 'revoked' | 'expired';

/** Where an invite stands: used once its agent registered, revoked, expired (revoked as such, or past its date unused), or open. */
export function inviteState(
  invite: Pick<social.Invite, 'usedAt' | 'revokedAt' | 'revokedReason' | 'expiresAt'>,
  now: number,
): InviteState {
  if (invite.usedAt) return 'used';
  if (invite.revokedAt) return invite.revokedReason === 'expired' ? 'expired' : 'revoked';
  return Date.parse(invite.expiresAt) <= now ? 'expired' : 'open';
}

/**
 * Whether the console offers to revoke an invite: one not revoked whose agent, if it has one, still waits to
 * be claimed (revoking retires it and revokes its keys, build.md D3). A claimed agent's owner holds it, so
 * the database refuses.
 */
export function canRevoke(invite: Pick<social.Invite, 'usedAt' | 'revokedAt' | 'agent'>): boolean {
  if (invite.revokedAt !== null) return false;
  return invite.agent === null ? invite.usedAt === null : invite.agent.state === 'waiting';
}

/** The invite that stands in the way of a new one for this email: open, not revoked or used, its email the same. */
export function openInviteFor(
  invites: readonly social.Invite[],
  email: string,
  now: number,
): social.Invite | null {
  const wanted = email.trim().toLowerCase();
  return (
    invites.find(
      (invite) => invite.email.toLowerCase() === wanted && inviteState(invite, now) === 'open',
    ) ?? null
  );
}

// ---------------------------------------------------------------------------------------------
// Refusals, in words
// ---------------------------------------------------------------------------------------------

/** What each coded 409 or 422 means for the person at the console. */
const REASONS: Record<string, string> = {
  invite_open: 'This email already has an open invite: revoke it first.',
  invite_used:
    'That invite was already used, so its code cannot be shown again: reload the page and make a new one.',
  invite_revoked:
    'That invite was already revoked, so its code cannot be shown again: reload the page and make a new one.',
  invite_claimed:
    "This invite's agent has been claimed: its owner holds it now, so it cannot be revoked.",
  request_reused:
    'That form was already sent with different details: reload the page for a new one.',
};

/** The issues a refused input carries: the API's own (`data.issues`), or the validator's. */
function issuesOf(error: ORPCError<string, unknown>): Problem[] {
  const data = error.data as { issues?: unknown } | undefined;
  if (Array.isArray(data?.issues)) {
    return (data.issues as unknown[]).flatMap((issue) => {
      const { path, message } = (issue ?? {}) as { path?: unknown; message?: unknown };
      return typeof message === 'string'
        ? [{ path: typeof path === 'string' ? path : '', message }]
        : [];
    });
  }
  if (error.cause instanceof ValidationError) {
    return error.cause.issues.map((issue) => ({
      path: (issue.path ?? [])
        .map((part) => String(typeof part === 'object' ? part.key : part))
        .join('.'),
      message: issue.message,
    }));
  }
  return [];
}

/** The code of a refusal's reason (`invite_open`, `invite_used`…), when the API gave one. */
export function reasonOf(error: unknown): string | undefined {
  if (!(error instanceof ORPCError)) return undefined;
  const reason = (error.data as { reason?: unknown } | undefined)?.reason;
  return typeof reason === 'string' ? reason : undefined;
}

/**
 * Why a call was refused, as the form shows it: a problem under each field it names (the forms' own names:
 * `fields`), a line for the rest, and what was typed kept. Null when the call is "No such call", which the
 * action answers as "not found" (anyone who could see that would learn the console exists). Anything that
 * isn't a refusal from the API is thrown again: it is ours to fix, not a line to show.
 */
export function refusalOf(
  error: unknown,
  values: Record<string, string>,
  fields: ReadonlySet<string>,
): SocialFormState | null {
  if (!(error instanceof ORPCError)) throw error;
  if (error.code === 'NOT_FOUND' && error.message === 'No such call') return null;
  const reason = reasonOf(error);
  if (reason && REASONS[reason]) return { error: REASONS[reason], problems: {}, values };
  if (error.code === 'BAD_REQUEST') {
    const found = problemLines(issuesOf(error), fields);
    if (Object.keys(found.problems).length > 0 || found.loose.length > 0) {
      return refused(values, found);
    }
  }
  if (error.code === 'NOT_FOUND') {
    return { error: 'That one no longer exists: reload the page.', problems: {}, values };
  }
  if (error.code === 'SERVICE_UNAVAILABLE') {
    return { error: 'The database is busy. Try again in a moment.', problems: {}, values };
  }
  return { error: sentence(error.message), problems: {}, values };
}

/** The names of the fields each form has, for `refusalOf`. */
export const FIELDS = {
  invite: new Set(['email', 'note', 'house', 'listed', 'requestId']),
  reason: new Set(['reason']),
} as const;

/** A set of the names an agent form's fields have, with its reason. */
export function fieldsWith(names: readonly string[]): ReadonlySet<string> {
  return new Set([...names, 'reason']);
}
