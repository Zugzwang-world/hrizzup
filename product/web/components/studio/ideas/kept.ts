import { ask } from '../calls.ts';

/** What somebody said about the guiding: ideas they never want again, lines about them that are wrong, and whether we may learn. */
export type Kept = { no: readonly string[]; learn: boolean };

const NOTHING: Kept = { no: [], learn: true };
const stores = new Map<string, ReturnType<typeof make>>();

/** One for each page, kept on this device and on the server, so that "Never" also holds on the next phone. */
export const keptOf = (id: string) => {
  const store = stores.get(id) ?? make(id);
  stores.set(id, store);
  return store;
};

function make(id: string) {
  const at = `hz-ideas-${id}`;
  const heard = new Set<() => void>();
  let now = NOTHING;
  let read = false;
  const put = (next: Kept) => {
    now = next;
    try {
      localStorage.setItem(at, JSON.stringify(next));
    } catch {
      // It still holds until the page is closed, and the server has it.
    }
    for (const tell of heard) tell();
  };
  return {
    now: () => now,
    listen: (tell: () => void) => {
      heard.add(tell);
      return () => heard.delete(tell);
    },
    async load() {
      if (read) return;
      read = true;
      try {
        const was = JSON.parse(localStorage.getItem(at) ?? 'null') as Partial<Kept> | null;
        if (was) put({ no: was.no ?? [], learn: was.learn ?? true });
      } catch {
        // Nothing kept here yet.
      }
      const answer = await ask('knows.get', { id });
      if (answer.ok)
        put({ no: [...new Set([...answer.no, ...now.no])], learn: answer.learn && now.learn });
    },
    /** `off` takes a word back: a line crossed out by mistake. */
    no(word: string, off = false) {
      const no = now.no.filter((one) => one !== word);
      put({ ...now, no: off ? no : [...no, word] });
      void ask('knows.set', { id, no: now.no });
    },
    learn(on: boolean) {
      put({ ...now, learn: on });
      void ask('knows.set', { id, learn: on });
    },
  };
}
