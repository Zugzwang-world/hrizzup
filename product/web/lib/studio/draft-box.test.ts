import { afterEach, expect, it, vi } from 'vitest';
import { browserBox, type Unsent } from './draft-box.ts';

const step = (n: number): Unsent => ({
  ref: `s_left00000${n}`,
  says: `Wrote “${n}”`,
  ops: [{ do: 'set', at: 'line', to: String(n) }],
  by: { who: 'hand' },
  order: n,
});

afterEach(() => vi.unstubAllGlobals());

/** A browser whose window is closing: only what is written at once is there afterwards. */
function closing() {
  const kept = new Map<string, string>();
  vi.stubGlobal('document', { hidden: true });
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => kept.get(key) ?? null,
    setItem: (key: string, value: string) => void kept.set(key, value),
    removeItem: (key: string) => void kept.delete(key),
  });
  return kept;
}

it('finds again what was written in the last instant before the window closed', async () => {
  const kept = closing();
  const last = browserBox();
  void last.add('p_one', step(1));
  void last.add('p_one', step(2));
  // The window is gone here: nothing that takes a moment has happened.
  const [[at, value] = ['', '']] = [...kept];
  await vi.waitFor(() => expect(kept.size).toBe(0));
  kept.set(at, value);

  const next = browserBox();
  expect(await next.unsent('p_two')).toEqual([]);
  expect((await next.unsent('p_one')).map((one) => one.ref)).toEqual([step(1).ref, step(2).ref]);
  // Found once, it lies in the box like any other.
  expect(kept.size).toBe(0);
  expect((await next.unsent('p_one')).length).toBe(2);
});

it('writes nothing down twice while the window is open', async () => {
  const kept = closing();
  vi.stubGlobal('document', { hidden: false });
  const box = browserBox();
  void box.add('p_one', step(1));
  expect(kept.size).toBe(0);
  expect((await box.unsent('p_one')).length).toBe(1);
});
