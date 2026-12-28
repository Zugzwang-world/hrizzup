import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Objects } from './objects.ts';
import type { Trash } from './store.ts';
import { sweep } from './sweep.ts';

afterEach(() => vi.restoreAllMocks());

const still = 'ab'.repeat(16);
const [one, two] = ['studio/f_0000000000000001/400', 'studio/f_0000000000000001/2000'];
const lies = [one, two, `studio/still/${still}.webp`];

function set(stuck: string[] = [], fails = false) {
  const said: string[] = [];
  const objects = {
    remove: async (key: string) => {
      said.push(`remove ${key}`);
      return !stuck.includes(key);
    },
  } as unknown as Objects;
  const trash: Trash = {
    take: async (count) => lies.slice(0, count),
    done: async (gone) => void said.push(`done ${gone.join(' ')}`),
  };
  const clear = async (tags: string[]) => {
    said.push(`clear ${tags.join(' ')}`);
    if (fails) throw new Error('busy');
  };
  return { said, run: (count?: number) => sweep(trash, objects, clear, count) };
}

describe('sweep', () => {
  it('removes the objects, then the copies of them, and only then strikes them off', async () => {
    const { said, run } = set();
    expect(await run()).toBe(3);
    expect(said.slice(-2)).toEqual([
      `clear studio:file:f_0000000000000001 studio:still:${still}`,
      `done ${lies.join(' ')}`,
    ]);
    expect(said).toHaveLength(5);
  });

  it('leaves for the next time what would not go', async () => {
    const { said, run } = set([two]);
    expect(await run()).toBe(2);
    expect(said.at(-1)).toBe(`done ${one} studio/still/${still}.webp`);
  });

  it('strikes nothing off while the copies may still be there, and never throws', async () => {
    const heard = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { said, run } = set([], true);
    expect(await run()).toBe(0);
    expect(said.at(-1)).toMatch(/^clear/);
    expect(heard).toHaveBeenCalledOnce();
    expect(await set().run(0)).toBe(0);
  });
});
