import type { FileFacts, Files, Op, Page } from '@hrizzup/page';
import { says } from '@/content/words/studio.ts';
import type { Guest } from '@/lib/studio/calls/b.ts';
import { isTrial } from './try/ids.ts';

export type { Guest };

/** One link to a page, as its owner sees it. */
export type Link = {
  id: string;
  name: string;
  sort: 'main' | 'private';
  /** The last part of a private link's address. */
  code: string | null;
  /** What it shows: `isOn` in `@hrizzup/page` reads these three. */
  show: string[];
  hide: string[];
  news: 'show' | 'hide';
  /** A day and time after which it opens nothing. */
  ends: string | null;
  off: boolean;
  made: string;
  /** The whole address, ready to be copied. Empty while there is none: a main link before its page is live. */
  address: string;
};

export type Finding = { code: string; id?: string; says: string; stop: boolean };
export type Version = {
  v: number;
  at: string;
  says: string;
  page: Page;
  files: Files;
  live: boolean;
};

/** One message, at most 500 letters. */
export type Note = {
  id: string;
  mine: boolean;
  says: string;
  /** What it is about: a thing on the page, by its name. */
  about?: string;
  at: string;
};

/** Two people who write to each other, one message each in turn. */
export type Talk = {
  id: string;
  /** The other one. */
  name: string;
  /** The address of their page, when they have one. */
  page?: string;
  /** Mail or phone. Only a page's owner sees it. */
  reach?: string;
  turn: 'mine' | 'theirs';
  /** Something came that hasn't been looked at. */
  fresh?: boolean;
  blocked?: boolean;
  notes: Note[];
};

/** Somebody one met: what they left, and whether it stands on the page. */
export type Meeting = {
  id: string;
  name: string;
  page?: string;
  reach?: string;
  line: string;
  day: string;
  place?: string;
  state: 'waits' | 'shown' | 'kept';
  /** The other one has a page of their own: they can stand on each other's. */
  both?: boolean;
  /** This is the line I left with them, offered for my own page. */
  back?: boolean;
};

export type Mine = {
  id: string;
  name: string;
  address: string | null;
  gift?: { to: string; state: 'made' | 'opened' | 'kept'; address: string };
  touched: string;
};

/** What the studio asks the server, by name: what goes in, what comes back. */
export type Calls = {
  'page.start': [{ page: Page }, { id: string }];
  'page.mine': [object, { pages: Mine[] }];
  /** The file is named by the browser that has it, so the page can hold it at once. */
  'files.send': [
    Pick<FileFacts, 'sort' | 'bytes'> &
      Partial<Pick<FileFacts, 'wide' | 'tall' | 'small'>> & {
        /** Null while there is no page yet: the page that is begun next takes it. */
        id: string | null;
        file: string;
        type: string;
      },
    { put: { url: string; headers: Record<string, string> } },
  ];
  'files.done': [{ id: string; file: string }, { file: FileFacts }];
  'steps.since': [
    { id: string; rev: number; screen: string },
    { rev: number; here: { ai?: Guest } },
  ];
  'links.list': [{ id: string }, { links: Link[] }];
  'links.make': [
    { id: string; name: string; show: readonly string[]; hide: readonly string[] },
    { link: Link },
  ];
  'links.set': [
    {
      id: string;
      link: string;
      name?: string;
      /** Only what was just switched. */
      show?: readonly string[];
      hide?: readonly string[];
      ends?: string | null;
      off?: boolean;
      renew?: true;
    },
    { link: Link; note?: string },
  ];
  /** Throws a private link away for good. The main one can only be closed. */
  'links.off': [{ id: string; link: string }, object];
  'name.free': [{ name: string }, { free: boolean; others: string[] }];
  /**
   * The name is only chosen the first time; left out, it is where the page stands or the person's own address. `replace`: they said yes
   * to taking down the other page that stands there (`why: 'taken'`). `note`: a line for the person.
   */
  'page.publish': [
    { id: string; name?: string; replace?: boolean },
    { name: string; address: string; v: number; at: string; note?: string },
  ];
  /** The newest ones. `more`: there are older ones that aren't here. */
  'page.versions': [{ id: string }, { versions: Version[]; more: boolean }];
  /** One step, so it can be undone like any other. `refused` names what couldn't come back. */
  'page.back': [
    { id: string; base: number; v: number },
    { steps: { ref: string }[]; refused: { says: string }[] },
  ];
  /** Takes the whole page off its address, and with it what every link opens; or puts it back. */
  'page.hide': [{ id: string; off: boolean }, { note?: string }];
  /**
   * A code for the page that is open here. It stays the same as long as somebody is let in with it. `zone`: the time this browser runs
   * on, such as Europe/London, which hours an AI writes down are meant in.
   */
  'ai.invite': [{ id: string; zone?: string }, { code: string; until: string }];
  /** `name`: the one that stood on the screen when they tapped. */
  'ai.let': [{ id: string; yes: boolean; name?: string }, object];
  'ai.rest': [{ id: string; on: boolean }, object];
  'ai.answer': [{ id: string; question: string; answer: string }, object];
  'ai.end': [{ id: string }, object];
  /** What an AI that can't come in by itself is told: who it works for, the page in short, how to answer, the wish. */
  'ai.text': [{ id: string; wish: string; for: 'paste' | 'free'; most: number }, { text: string }];
  /** `to` is a page's name or a private link's code. Who writes is known from the sign-in, or from this browser's own cookie. */
  'talk.mine': [{ to: string }, { me: { name: string; page: string } | null; talk: Talk | null }];
  'talk.send': [
    { to: string; says: string; about?: string; name?: string; reach?: string; check?: string },
    { talk: Talk },
  ];
  'talk.pile': [object, { talks: Talk[]; meetings: Meeting[] }];
  /** Whether anything is new, for the dot. */
  'talk.new': [object, { fresh: boolean }];
  'talk.answer': [{ talk: string; says: string }, { talk: Talk }];
  'talk.seen': [{ talk: string }, object];
  'talk.block': [{ talk: string; on: boolean }, object];
  'talk.throw': [{ talk: string }, object];
  'gift.make': [
    { id: string; from: string; words?: string; day?: string },
    { address: string; state: 'made' | 'opened' | 'kept' },
  ];
  'gift.back': [{ id: string }, object];
  /** Somebody pressed Open. */
  'gift.open': [{ code: string }, object];
  'gift.keep': [{ code: string; name: string }, { id: string; address: string }];
  'meet.code': [{ renew?: true }, { name: string; kind: Page['kind']; address: string | null }];
  'meet.leave': [
    {
      code: string;
      line: string;
      day: string;
      place?: string;
      name?: string;
      reach?: string;
      check?: string;
    },
    object,
  ];
  /** `shown` puts it on the page, `kept` keeps it for its owner, `away` throws it away, for either side and at any time. */
  'meet.set': [{ id: string; to: 'shown' | 'kept' | 'away' }, object];
  /** The guiding: what a page's owner never wants again or crossed out about themselves, and whether we may learn from the page. */
  'knows.get': [{ id: string }, { no: string[]; learn: boolean }];
  'knows.set': [{ id: string; no?: readonly string[]; learn?: boolean }, object];
  /** Finds the changes in whatever came back. Nothing is kept by asking. */
  'ai.paste': [{ id: string; text: string; zone?: string }, Read];
};

/** What could be used of an answer, what couldn't, and what it said to the person besides. */
export type Read = {
  steps: { ops: Op[]; says: string }[];
  left: string[];
  words?: string;
};

export type No = { ok: false; why: string; says: string; findings?: Finding[] };
export type Answer<T> = ({ ok: true } & T) | No;

type Asks = <Name extends keyof Calls>(
  name: Name,
  input: Calls[Name][0],
) => Promise<Answer<Calls[Name][1]>>;

const lost: No = { ok: false, why: 'lost', says: '' };
const later: No = { ok: false, why: 'not-here', says: `${says.later} ${says.laterSays}` };

const overTheLine: Asks = async (name, input) => {
  const body = JSON.stringify(input);
  try {
    const answer = await fetch(`/api/studio/${name}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body,
      // A change on its way still arrives when the page is left. A browser takes no more than 64 KB this way.
      keepalive: body.length < 60_000,
    });
    const said: unknown = await answer.json();
    if (!said || typeof said !== 'object' || !('ok' in said)) return lost;
    // A part of the builder that isn't there yet says so, and never that the connection is gone.
    if ('why' in said && said.why === 'not-here') return { ...later };
    return said as never;
  } catch {
    return lost;
  }
};

let asks: Asks = overTheLine;

/** Asks the server. It never throws: no connection is an answer too (`why: 'lost'`). */
export const ask: Asks = async (name, input) => {
  // A page to try things on is answered in this browser.
  if ('id' in input && isTrial(input.id)) {
    return (await import('./try/here.ts')).answerHere(name, { ...input, id: input.id }) as never;
  }
  return asks(name, input);
};

/** Tests and the studio's own example pages answer by themselves. */
export function answerWith(other: Asks): void {
  asks = other;
}
