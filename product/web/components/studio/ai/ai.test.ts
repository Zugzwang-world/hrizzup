import type { Op, Page, Step } from '@hrizzup/page';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { guide } from '@/content/words/connect-guide.ts';
import { ai as says } from '@/content/words/studio-ai.ts';
import type { Shown } from '@/lib/studio/draft.ts';
import { answerWith, type Read } from '../calls.ts';
import type { Standing } from '../open.ts';
import { bringBack, leftOver } from './answers.ts';
import { conversationOf } from './conversation.ts';
import { copies, door, places } from './guide.ts';
import {
  choose,
  comeBack,
  comesBack,
  FREE,
  forget,
  howMany,
  modelName,
  say,
  signedIn,
  wayIn,
  wentFrom,
} from './openrouter.ts';
import { changes, touchedBy, turnOf } from './turns.ts';

const storage = () => {
  const kept = new Map<string, string>();
  return {
    getItem: (name: string) => kept.get(name) ?? null,
    setItem: (name: string, value: string) => void kept.set(name, value),
    removeItem: (name: string) => void kept.delete(name),
  };
};
let calls: { url: string; body: Record<string, unknown>; headers: Headers }[] = [];
let replies: (() => Response)[] = [];
const reply = (body: unknown, status = 200) =>
  replies.push(() => new Response(JSON.stringify(body), { status }));
const words = (content: string, model = 'x/free-one:free') =>
  reply({ model, choices: [{ message: { content } }] });

beforeEach(() => {
  calls = [];
  replies = [];
  vi.stubGlobal('localStorage', storage());
  vi.stubGlobal('sessionStorage', storage());
  vi.stubGlobal('fetch', async (url: string, init: RequestInit = {}) => {
    calls.push({
      url,
      body: init.body ? JSON.parse(String(init.body)) : {},
      headers: new Headers(init.headers),
    });
    const next = replies.shift();
    if (!next) throw new TypeError('no connection');
    return next();
  });
});
afterEach(() => vi.unstubAllGlobals());

const step = (n: number, more: Partial<Shown> = {}): Shown => ({
  n,
  ref: `r${n}`,
  by: { who: 'ai', name: 'Claude' },
  says: `did ${n}`,
  ops: [],
  back: [],
  isSent: true,
  ...more,
});

const page = {
  things: [
    { id: 't_a', band: 'b_1', fill: { items: { $from: 'lists/l_1' } } },
    { id: 't_b', band: 'b_1', fill: { text: { $from: 'facts/phone' } } },
    { id: 't_c', band: 'b_2', fill: { text: 'lists/l_1 is only a word here' } },
  ],
  bands: [{ id: 'b_1' }, { id: 'b_2' }],
} as unknown as Page;

describe('a turn', () => {
  it('holds what the AI did since then, without what was taken back or done by hand', () => {
    const steps = [
      step(1),
      step(2),
      step(3, { by: { who: 'hand' } }),
      step(4),
      step(5, { undoes: 2, by: { who: 'hand' } }),
    ];
    expect(turnOf(steps, new Set(['r1'])).map((one) => one.n)).toEqual([4]);
    expect(turnOf(steps, new Set()).map((one) => one.n)).toEqual([1, 4]);
  });
  it('knows where each change is seen: the thing, the part, everything a list is poured into, the whole page', () => {
    const at = (op: Op) => touchedBy(page, { ops: [op] });
    expect(at({ do: 'set', at: 'things/t_c/fill/text', to: 'x' }).things).toEqual(['t_c']);
    expect(at({ do: 'set', at: 'lists/l_1/items/i_1/price', to: '2' }).things).toEqual(['t_a']);
    expect(at({ do: 'set', at: 'facts/phone', to: '2' }).things).toEqual(['t_b']);
    expect(at({ do: 'move', in: 'bands', id: 'b_2', after: null }).bands).toEqual(['b_2']);
    expect(at({ do: 'set', at: 'look/colours', to: [] }).whole).toBe(true);
    // What is gone can't be shown.
    expect(at({ do: 'drop', in: 'things', id: 't_gone' }).things).toEqual([]);
  });
  it('is counted in words', () => {
    expect([changes(1), changes(7), changes(30)]).toEqual([
      'One change',
      'Seven changes',
      '30 changes',
    ]);
  });
});

describe('signing in at OpenRouter', () => {
  it('sends only a hash, and makes a key of the code with the secret behind it', async () => {
    const to = new URL(await wayIn('https://hrizzup.com/studio/ai'));
    expect(to.origin + to.pathname).toBe('https://openrouter.ai/auth');
    const state = to.searchParams.get('state');
    reply({ key: 'sk-or-1' });
    expect(await comeBack('code-1', state)).toBe(true);
    const { url, body } = calls[0] as (typeof calls)[number];
    expect(url).toBe('https://openrouter.ai/api/v1/auth/keys');
    const hash = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(String(body.code_verifier)),
    );
    expect(Buffer.from(hash).toString('base64url')).toBe(to.searchParams.get('code_challenge'));
    expect(signedIn()?.key).toBe('sk-or-1');
  });
  it('remembers which page somebody went from, and tells OpenRouter nothing of it', async () => {
    const to = new URL(await wayIn('https://hrizzup.com/studio/ai', 'p_aaaaaaaaaaaa'));
    expect(to.href).not.toContain('p_aaaaaaaaaaaa');
    expect(wentFrom()).toBe('p_aaaaaaaaaaaa');
    await comeBack('code-1', 'somebody-else');
    expect(wentFrom()).toBeUndefined();
  });
  it('takes no code that this browser didn’t ask for, and none twice', async () => {
    const to = new URL(await wayIn('https://hrizzup.com/studio/ai'));
    expect(await comeBack('code-1', 'somebody-else')).toBe(false);
    expect(await comeBack('code-1', to.searchParams.get('state'))).toBe(false);
    expect(calls).toEqual([]);
    expect(signedIn()).toBeNull();
  });
  it('speaks only to OpenRouter', async () => {
    localStorage.setItem('hz-openrouter', JSON.stringify({ key: 'k' }));
    words('hello');
    await say([{ role: 'user', content: 'hi' }], new AbortController().signal);
    reply({ data: { is_free_tier: true, free_model_daily_requests: { remaining: 36 } } });
    expect(await howMany()).toEqual({ left: 36, credit: false });
    for (const call of calls) expect(new URL(call.url).origin).toBe('https://openrouter.ai');
    expect(calls[0]?.body.model).toBe(FREE);
  });
  it('uses the AI somebody chose, and goes back to the free one', async () => {
    localStorage.setItem('hz-openrouter', JSON.stringify({ key: 'k' }));
    choose('a/b');
    expect(signedIn()).toEqual({ key: 'k', model: 'a/b' });
    choose(FREE);
    expect(signedIn()).toEqual({ key: 'k' });
    forget();
    expect(signedIn()).toBeNull();
  });
  it.each([
    [401, { error: { message: 'No auth' } }, 'key'],
    [402, { error: { message: 'Insufficient credits' } }, 'credit'],
    [404, { error: { message: 'No endpoints found matching your data policy' } }, 'closed'],
    [429, { error: { message: 'Rate limit exceeded: free-models-per-day' } }, 'none-left'],
    [429, { error: { message: 'Rate limit exceeded: free-models-per-min' } }, 'soon'],
    [502, { error: { message: 'Provider returned error' } }, 'busy'],
    [200, { error: { code: 429, message: 'free-models-per-min' } }, 'soon'],
    [200, { choices: [{ error: { code: 502 }, message: { content: 'half an ans' } }] }, 'busy'],
  ])('says what a refusal means: %i %o', async (status, body, why) => {
    localStorage.setItem('hz-openrouter', JSON.stringify({ key: 'k' }));
    reply(body, status);
    expect(await say([], new AbortController().signal)).toEqual({ ok: false, why });
  });
  it('reads a model’s name and the hour the day ends', () => {
    expect(modelName('upstage/solar-pro-3:free')).toBe('solar-pro-3');
    expect(comesBack(new Date('2026-12-28T11:00:00Z'))).toMatch(/^\d\d:\d\d$/);
  });
});

/** A draft that only writes down what is done to it. */
function draft(id: string): Standing {
  const steps: Shown[] = [];
  return {
    id,
    page,
    live: { screens: 1, saved: 'yes' },
    get rev() {
      return steps.length;
    },
    steps,
    do(ops: Op[], line: string, more: { of?: string; by?: Step['by'] } = {}) {
      steps.push(step(steps.length + 1, { ops, says: line, ...more }));
      return `r${steps.length}`;
    },
    undo() {},
    redo() {},
    on: () => () => {},
  } as unknown as Standing;
}
const night: Read['steps'] = [
  { ops: [{ do: 'set', at: 'look/light', to: 'night' }], says: 'Made it night' },
];
const answers = (reads: Read[]) =>
  answerWith((async (name: string) => {
    if (name === 'ai.text') return { ok: true, text: 'the page in short' };
    if (name === 'ai.paste') return { ok: true, ...(reads.shift() ?? { steps: [], left: [] }) };
    return { ok: false, why: 'lost', says: '' };
  }) as Parameters<typeof answerWith>[0]);

describe('an answer that comes back', () => {
  it('goes onto the page as one turn, under the name of that AI, and says what couldn’t be used', async () => {
    const one = draft('d_paste');
    answers([{ steps: [...night, ...night], left: ['?'] }]);
    const back = await bringBack(one, 'text', 'ChatGPT');
    expect(back.ok && back.refs).toEqual(['r1', 'r2']);
    expect(new Set(one.steps.map((s) => s.of)).size).toBe(1);
    expect(one.steps[0]?.by).toEqual({ who: 'ai', name: 'ChatGPT' });
    expect(leftOver.of('d_paste')).toEqual(['?']);
  });
});

describe('talking with the free AI', () => {
  beforeEach(() => localStorage.setItem('hz-openrouter', JSON.stringify({ key: 'k' })));

  it('names the fault and asks once more when nothing could be used, then puts it on the page', async () => {
    const talk = conversationOf(draft('d_twice'));
    answers([
      { steps: [], left: ['no block'] },
      { steps: night, left: [], words: 'Done.' },
    ]);
    words('chatter');
    words('good');
    await talk.send('Make it night');
    const { entries, busy } = talk.now();
    expect(busy).toBeNull();
    expect(entries.map((one) => one.who)).toEqual(['me', 'ai']);
    expect(calls.filter((one) => one.url.endsWith('completions'))).toHaveLength(2);
    expect(JSON.stringify(calls[1]?.body)).toContain('no block');
  });
  it('gives up after the second try, and says that nothing was changed', async () => {
    const one = draft('d_never');
    const talk = conversationOf(one);
    answers([]);
    words('chatter');
    words('chatter');
    await talk.send('Make it night');
    expect(talk.now().entries.at(-1)).toMatchObject({
      who: 'fault',
      says: says.openrouter.rubbish,
    });
    expect(calls.filter((c) => c.url.endsWith('completions'))).toHaveLength(2);
    expect(one.steps).toEqual([]);
  });
  it('keeps the wish when the connection is gone', async () => {
    const talk = conversationOf(draft('d_lost'));
    answers([]);
    await talk.send('Make it night');
    expect(talk.now().entries.at(-1)).toMatchObject({
      who: 'fault',
      says: says.openrouter.faults.lost,
      wish: 'Make it night',
    });
  });
  it('stops when it is told to, and changes nothing afterwards', async () => {
    const one = draft('d_stop');
    const talk = conversationOf(one);
    answers([{ steps: night, left: [] }]);
    words('late');
    const going = talk.send('Make it night');
    talk.stop();
    await going;
    expect(one.steps).toEqual([]);
    expect(talk.now().busy).toBeNull();
  });
});

describe('the guide', () => {
  it('has at most six steps a way, and every step is one or two short sentences', () => {
    for (const part of guide)
      for (const way of part.ways) {
        expect(way.steps.length).toBeLessThanOrEqual(6);
        for (const one of way.steps) expect(one.do.length).toBeLessThan(130);
      }
  });
  it('ends with the last thing to do over there where the studio itself goes on', () => {
    const steps = guide.find((one) => one.id === 'chatgpt')?.ways[1]?.steps ?? [];
    const adding = steps.filter((one) => !one.after);
    // what follows is only on `/connect`, or on the page
    expect(steps.slice(0, adding.length)).toEqual(adding);
    expect(adding.at(-1)?.press).toBe('Create as a plugin');
    for (const { do: line } of adding) expect(line).not.toMatch(/Test it|Let it in/);
  });
  it('leads to our own door, and Claude’s form is filled in with it', () => {
    const form = new URL(places['claude-form']('https://hrizzup.com'));
    expect(form.origin).toBe('https://claude.ai');
    expect(form.searchParams.get('connectorUrl')).toBe(door('https://hrizzup.com'));
    expect(JSON.parse(`{${copies['lm-studio']('https://hrizzup.com')}}`)).toEqual({
      hrizzup: { url: 'https://hrizzup.com/api/v1/connect' },
    });
  });
  it('never calls it what it isn’t called here', () => {
    const lines = JSON.stringify([
      says.which,
      says.notes,
      says.wishes,
      says.knock,
      says.turn,
      says.openrouter,
    ]).toLowerCase();
    for (const word of ['token', 'prompt', 'generate', 'widget', 'element', 'canvas', 'oops', '!'])
      expect(lines).not.toContain(word);
  });
});
