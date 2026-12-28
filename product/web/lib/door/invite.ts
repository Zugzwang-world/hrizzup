import type { Guest } from '../studio/calls/b.ts';
import { signature } from '../studio/secret.ts';
import type { Me } from '../studio/store.ts';

/**
 * Who may work on one page with their AI, as one small record that ends by itself (docs/design/ai-door.md, rules 1 to 5). Everything
 * here is worked out from the record, what happens and the time: nothing is kept, asked or sent. Each event answers the record as it is
 * now, or null when the page has no open code any more.
 */
type At = { app: string; at: number };
type Count = { at: number; n: number };
export type Question = {
  id: string;
  says: string;
  answers: string[];
  answer?: string;
  /** When the AI was told the answer. It stays a minute longer, for the same question that came twice. */
  told?: number;
};
export type Invite = {
  /** What the code is worked out from: another one, another code. */
  nonce: string;
  /** Whose AI it is. Never more than the page's owner as the store knows them, so the store checks all it does as theirs. */
  me: Me;
  /** The time the person's browser runs on. */
  zone?: string;
  until: number;
  /** The page's revision as the AI was last told it. */
  told: number;
  in?: At;
  /** It knocks and waits. */
  asks?: At;
  /** It was told "not now". */
  no?: At;
  rests?: true;
  doing?: { says: string; at: number };
  question?: Question;
  calls: Count;
  steps: Count;
  /** What its newest changes were judged by: the same call once more is judged by the same, whatever it was told since. */
  judged?: { of: string; seen: number }[];
};

const MINUTE = 60_000;
/** An unused code. */
export const WAITS_FOR = 15 * MINUTE;
/** From the yes on. */
export const STAYS_FOR = 12 * 60 * MINUTE;
/** The code's own note lives a little longer than whoever comes in with it. */
export const CODE_FOR = 13 * 60 * MINUTE;
const NOT_NOW_FOR = MINUTE;
/** How long what it says it does stays true without a word from it. */
const DOING_FOR = 45_000;
const CALLS_A_MINUTE = 60;
const STEPS_AN_HOUR = 400;
export const LETTERS = { doing: 60, question: 200, answer: 40, answers: 4 } as const;

// ———— the code

const SIGNS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

/** 80 bits, in four fours: K7QP-M3XW-9RTB-6HNC. */
export function codeFor(page: string, nonce: string): string {
  const bytes = signature('ai-code', `${page} ${nonce}`);
  let bits = 0n;
  for (const byte of bytes.subarray(0, 10)) bits = (bits << 8n) | BigInt(byte);
  let code = '';
  for (let at = 75n; at >= 0n; at -= 5n) code += SIGNS[Number((bits >> at) & 31n)];
  return code.match(/.{4}/g)?.join('-') ?? '';
}

/** A code as somebody typed or an app passed it on, put right; null when it can't be one. */
export function readCode(said: unknown): string | null {
  if (typeof said !== 'string' || said.length > 200) return null;
  const signs = said.toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1');
  const code = [...signs].filter((one) => SIGNS.includes(one)).join('');
  return code.length === 16 ? (code.match(/.{4}/g)?.join('-') ?? null) : null;
}

/** What a code is kept under, so that whoever reads the keys can't come in. */
export const hashOfCode = (code: string): string =>
  signature('ai-door', code).toString('hex').slice(0, 32);

// ———— the record as text

export const written = (invite: Invite): string => JSON.stringify(invite);
export function read(text: string | null, now: number): Invite | null {
  if (text === null) return null;
  try {
    const invite = JSON.parse(text) as Invite;
    return invite.until > now ? invite : null;
  } catch {
    return null;
  }
}

// ———— what the person does

/** Asked for a code: the one that is open stays, and an unused one gets its time anew, so a link already sent doesn't die. */
export function invited(had: Invite | null, me: Me, nonce: string, now: number): Invite {
  if (!had) {
    const none = { at: now, n: 0 };
    return { nonce, me, until: now + WAITS_FOR, told: 0, calls: none, steps: none };
  }
  return had.in ? had : { ...had, until: Math.max(had.until, now + WAITS_FOR) };
}

/**
 * Yes or not now. Without a knock nothing happens: a dialog that closes after the yes says no as well. `name` is who the person saw
 * asking: a tap that was meant for one never lets another in.
 */
export function answered(invite: Invite, yes: boolean, now: number, name?: string): Invite {
  const { asks, no: _, ...rest } = invite;
  if (!asks || (name !== undefined && name !== asks.app)) return invite;
  if (!yes) return { ...rest, no: { app: asks.app, at: now } };
  // Somebody else's turn begins with nothing of whoever was in before.
  const { rests: __, doing: ___, question: ____, judged: _____, ...clear } = rest;
  return { ...clear, in: { app: asks.app, at: now }, until: now + STAYS_FOR };
}

export function rested(invite: Invite, on: boolean): Invite {
  const { rests: _, ...rest } = invite;
  return on ? { ...rest, rests: true } : rest;
}

/** One of the answers it offered, once. */
export function replied(invite: Invite, id: string, answer: string): Invite {
  const { question } = invite;
  if (question?.id !== id || question.answer !== undefined) return invite;
  return question.answers.includes(answer)
    ? { ...invite, question: { ...question, answer } }
    : invite;
}

/**
 * The page's owner, as the store has just let them through, beside the one this AI came in for. Signing in keeps it; when the page has
 * become somebody else's, or it is the giver's who gave it away, its AI has to go.
 */
export function ownedBy(invite: Invite, me: Me): Invite | null {
  const { me: had } = invite;
  if (had.account !== null && had.account === me.account) return invite;
  if (had.secret === null || had.secret !== me.secret) return null;
  if (had.account !== null) return me.account === null ? invite : null;
  return me.account === null ? invite : { ...invite, me };
}

// ———— what the AI does

/** Whoever comes in under no name we know counts as the one that is in. */
export const YOUR_AI = 'Your AI';
export const isIn = (invite: Invite, app: string): boolean =>
  invite.in !== undefined && (invite.in.app === app || app === YOUR_AI);
/** It was turned away within the last minute. */
export const wasTurnedAway = (invite: Invite, app: string, now: number): boolean =>
  invite.no?.app === app && now - invite.no.at < NOT_NOW_FOR;

/** It asks to be let in. The first knock stands until it is answered. */
export function knocked(invite: Invite, app: string, now: number): Invite {
  if (isIn(invite, app) || invite.asks || wasTurnedAway(invite, app, now)) return invite;
  return { ...invite, asks: { app, at: now } };
}

/** What it says it does next; without words it does nothing now. */
export function does(invite: Invite, says: string | null, now: number): Invite {
  const { doing: _, ...rest } = invite;
  return says ? { ...rest, doing: { says, at: now } } : rest;
}

/** The same question again keeps its place, and an answer that came for it; a while after that it is asked anew. */
export function wondered(invite: Invite, question: Question, now: number): Invite {
  const { question: had } = invite;
  const isSame = had?.id === question.id && now - (had.told ?? now) < MINUTE;
  return isSame ? invite : { ...invite, question };
}

/** The answer the AI hasn't been told yet. */
export const newAnswer = ({ question }: Invite): string | undefined =>
  question?.told === undefined ? question?.answer : undefined;

/** An answer, once it was passed on. */
export function heard(invite: Invite, now: number): Invite {
  const { question } = invite;
  if (!question || newAnswer(invite) === undefined) return invite;
  return { ...invite, question: { ...question, told: now } };
}

function counted(had: Count, more: number, most: number, within: number, now: number) {
  const count = now - had.at < within ? { at: had.at, n: had.n + more } : { at: now, n: more };
  return count.n > most ? null : count;
}
/** One more call, or null when there were too many this minute. */
export function called(invite: Invite, now: number): Invite | null {
  const calls = counted(invite.calls, 1, CALLS_A_MINUTE, MINUTE, now);
  return calls && { ...invite, calls };
}
export function stepped(invite: Invite, n: number, now: number): Invite | null {
  const steps = counted(invite.steps, n, STEPS_AN_HOUR, 60 * MINUTE, now);
  return steps && { ...invite, steps };
}

/** The revision a call with this name was judged by, if it came before. */
export const judgedBy = ({ judged }: Invite, of: string): number | undefined =>
  judged?.find((one) => one.of === of)?.seen;
const JUDGED_MOST = 8;
export function judges(invite: Invite, of: string, seen: number): Invite {
  if (judgedBy(invite, of) !== undefined) return invite;
  return { ...invite, judged: [...(invite.judged ?? []), { of, seen }].slice(-JUDGED_MOST) };
}
/** It has looked at the page: what it sends now, it sends knowing that. */
export function looked({ judged: _, ...invite }: Invite): Invite {
  return invite;
}

// ———— what the screens are told

/** The one who knocks or is in; nothing while a code only waits. */
export function guestOf(invite: Invite, now: number): Guest | undefined {
  const { asks, in: here, rests, doing, question } = invite;
  const who = asks ?? here;
  if (!who) return undefined;
  const state = asks ? 'asks' : rests ? 'rests' : 'here';
  if (state !== 'here') return { name: who.app, state };
  return {
    name: who.app,
    state,
    ...(doing && now - doing.at < DOING_FOR ? { doing: doing.says } : {}),
    ...(question && question.answer === undefined
      ? { question: { id: question.id, says: question.says, answers: question.answers } }
      : {}),
  };
}
/** An open code nobody has used: the screens ask more often, so that a knock is seen at once. */
export const isAwaited = (invite: Invite): boolean => !invite.in && !invite.asks;
