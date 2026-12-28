import { says as studio } from '@/content/words/studio.ts';
import { ai as words } from '@/content/words/studio-ai.ts';
import type { Draft } from '@/lib/studio/draft.ts';
import { ask } from '../calls.ts';
import { bringBack } from './answers.ts';
import { comesBack, type Fault, howMany, type Left, type Line, say } from './openrouter.ts';

export type Entry =
  | { id: number; who: 'me'; says: string }
  | {
      id: number;
      who: 'ai';
      says?: string;
      refs: readonly string[];
      left: readonly string[];
      model: string;
    }
  | { id: number; who: 'fault'; says: string; wish: string; signIn?: true };

export type Talk = {
  entries: readonly Entry[];
  busy: 'thinking' | 'working' | null;
  left: Left | null;
};

export type Conversation = {
  now: () => Talk;
  listen: (fn: () => void) => () => void;
  send: (wish: string) => Promise<void>;
  stop: () => void;
  count: () => Promise<void>;
};

const all = new Map<string, { with: Conversation; on: { draft: Draft } }>();

/** What is said with the free AI, one for each page. It goes on while its drawer is closed. */
export function conversationOf(draft: Draft): Conversation {
  const there = all.get(draft.id);
  // The page was closed and opened again meanwhile: what is said goes on with the draft that is open now.
  if (there) {
    there.on.draft = draft;
    return there.with;
  }
  const on = { draft };
  let talk: Talk = { entries: [], busy: null, left: null };
  let id = 0;
  let stop: AbortController | null = null;
  const fns = new Set<() => void>();
  const set = (to: Partial<Talk>) => {
    talk = { ...talk, ...to };
    for (const fn of fns) fn();
  };
  const add = (entry: Entry) => set({ entries: [...talk.entries, entry] });
  const next = () => {
    id += 1;
    return id;
  };

  /** What was said before, in short: the wishes and what it said to them. The page itself always goes along as it is now. */
  const before = (): Line[] =>
    talk.entries
      .slice(-7, -1)
      .flatMap((one): Line[] =>
        one.who === 'me'
          ? [{ role: 'user', content: one.says }]
          : one.who === 'ai' && one.says
            ? [{ role: 'assistant', content: one.says }]
            : [],
      );

  const faultLine = (why: Fault): string => {
    const { faults, noneLeft } = words.openrouter;
    if (why === 'none-left') return noneLeft(comesBack());
    return why === 'stopped' ? '' : faults[why];
  };

  const run = async (wish: string, signal: AbortSignal): Promise<void> => {
    const fault = (says: string, more: { signIn?: true } = {}) =>
      add({ id: next(), who: 'fault', says, wish, ...more });
    const told = await ask('ai.text', { id: draft.id, wish, for: 'free', most: 9000 });
    if (signal.aborted) return;
    if (!told.ok) return fault(studio.lost);
    const lines: Line[] = [
      { role: 'system', content: told.text },
      ...before(),
      { role: 'user', content: wish },
    ];
    // Twice at most: a free AI often gets the form right once the fault is named. Each try is one of the day's fifty.
    for (let round = 1; round <= 2; round += 1) {
      const answer = await say(lines, signal);
      if (signal.aborted || (!answer.ok && answer.why === 'stopped')) return;
      if (!answer.ok)
        return fault(faultLine(answer.why), answer.why === 'key' ? { signIn: true } : {});
      set({ busy: 'working' });
      const back = await bringBack(on.draft, answer.text, words.names.openrouter);
      if (!back.ok) return fault(studio.lost);
      if (back.steps.length > 0 || back.words) {
        add({
          id: next(),
          who: 'ai',
          ...(back.words ? { says: back.words } : {}),
          refs: back.refs,
          left: back.left,
          model: answer.model,
        });
        return;
      }
      set({ busy: 'thinking' });
      lines.push(
        { role: 'assistant', content: answer.text.slice(0, 2000) },
        {
          role: 'user',
          content: `None of that could be used${back.left[0] ? ` (${back.left[0]})` : ''}. Answer again with the block of changes only, exactly in the form shown above.`,
        },
      );
    }
    fault(words.openrouter.rubbish);
  };

  const conversation: Conversation = {
    now: () => talk,
    listen(fn) {
      fns.add(fn);
      return () => {
        fns.delete(fn);
      };
    },
    async send(wish) {
      if (talk.busy) return;
      stop = new AbortController();
      const { signal } = stop;
      add({ id: next(), who: 'me', says: wish });
      set({ busy: 'thinking' });
      await run(wish, signal);
      set({ busy: null });
      void conversation.count();
    },
    stop() {
      stop?.abort();
      set({ busy: null });
    },
    async count() {
      const left = await howMany();
      set({ left });
    },
  };
  all.set(draft.id, { with: conversation, on });
  return conversation;
}
