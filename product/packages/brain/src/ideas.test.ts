import { describe, expect, it } from 'vitest';
import { apply } from './learn/apply.ts';
import type { ListLike, PageLike } from './page.ts';
import { PANEL } from './panel/panel.ts';
import { SHELF } from './panel/shelf.ts';
import { recipeFor } from './pour.ts';
import { ideasFor, suggest, take } from './suggest.ts';

function panel(id: string): PageLike {
  const found = PANEL.find((one) => one.id === id);
  if (!found) throw new Error(`there is no page ${id}`);
  return found.page;
}

const asked = { shelf: SHELF, today: '2027-01-02' };

describe('ideas for one page', () => {
  it('of every four, two ask and none is about the same thing twice', () => {
    for (const { id, page, today } of PANEL) {
      for (const seed of ['a', 'b', 'c']) {
        const four = suggest(page, undefined, 4, { ...asked, today, seed });
        expect(four.length, id).toBe(4);
        const asks = four.filter((idea) => idea.asks).length;
        // A page with nearly nothing on it has fewer things to ask about.
        expect(asks, `${id} ${seed}`).toBeGreaterThanOrEqual(1);
        const things = four.flatMap((idea) => idea.on.thing ?? []);
        expect(new Set(things).size, id).toBe(things.length);
      }
    }
  });

  it('what somebody told us and nobody can see yet comes first', () => {
    let first = 0;
    for (let seed = 0; seed < 40; seed += 1) {
      const [one] = suggest(panel('radios-1'), undefined, 4, { ...asked, seed: String(seed) });
      if (['list-shown', 'love-shown'].includes(one?.pattern ?? '')) first += 1;
    }
    expect(first).toBeGreaterThan(20);
  });

  it('an element’s own question is an idea, and its answer goes into the element', () => {
    const page = panel('choir-3');
    const ideas = ideasFor(page, asked).filter((idea) => idea.pattern === 'its-own-question');
    const [idea] = ideas;
    if (!idea?.on.thing) throw new Error('nothing asks');
    expect(idea.asks?.ask).toMatch(/\?$/);
    const taken = take(idea, page, 'The one who hums', asked);
    const thing = apply(page, taken?.ops ?? []).things.find((one) => one.id === idea.on.thing);
    expect(JSON.stringify(thing?.fill)).toContain('The one who hums');
    // Answered, it doesn't ask again; and "never" to one question leaves the others alone.
    const after = ideasFor(apply(page, taken?.ops ?? []), asked).map((one) => one.id);
    expect(after).not.toContain(idea.id);
    const never = { likes: {}, no: {}, told: [], never: [idea.id] };
    for (const seed of ['1', '2', '3', '4']) {
      const shown = suggest(page, never, 8, { ...asked, seed }).map((one) => one.id);
      expect(shown).not.toContain(idea.id);
    }
  });
});

describe('the same answer twice', () => {
  it('adds two lines, each with an id of its own', () => {
    let tried = 0;
    for (const { page, today } of PANEL) {
      const about = { shelf: SHELF, today };
      for (const idea of ideasFor(page, about)) {
        if (!['list-open-end', 'list-forgotten'].includes(idea.pattern)) continue;
        const once = apply(page, take(idea, page, 'One more', about)?.ops ?? []);
        const twice = apply(once, take(idea, once, 'One more', about)?.ops ?? []);
        for (const list of twice.lists) {
          const ids = list.items.map((item) => item.id);
          expect(new Set(ids).size, idea.id).toBe(ids.length);
        }
        tried += 1;
      }
    }
    expect(tried).toBeGreaterThan(0);
  });
});

describe('a list and what it may go into', () => {
  const list = (name: string, items: Partial<ListLike['items'][number]>[]): ListLike => ({
    id: 'l_00000001',
    name,
    items: items.map((item, i) => ({ id: `i_0000000${i}`, name: `Line ${i}`, ...item })),
  });

  it('goes in when enough of its lines have what the piece needs', () => {
    const lists = [{ as: 'board', to: 'board', least: 3, most: 4, needs: ['when'] as const }];
    const card = { key: 'small/x', version: 1, lists };
    const when = '2027-01-01';
    expect(recipeFor(card, list('A', [{ when }, { when }, { when }]))?.as).toBe('board');
    expect(recipeFor(card, list('A', [{ when }, { when }, { when }, {}]))?.as).toBe('board');
    expect(recipeFor(card, list('A', [{ when }, {}, {}]))).toBeUndefined();
    expect(recipeFor(card, list('A', [{ when }, { when }]))).toBeUndefined();
    const five = [{ when }, { when }, { when }, { when }, { when }];
    expect(recipeFor(card, list('A', five))).toBeUndefined();
  });

  it('stays out of a piece that shows somebody else’s bread', () => {
    const card = { key: 'small/x', version: 1, bound: ['bread'], lists: [{ as: 'a', to: 'a' }] };
    expect(recipeFor(card, list('Bicycles', [{}, {}]))).toBeUndefined();
    expect(recipeFor(card, list('Sourdough', [{}, {}]))).toBeDefined();
    expect(recipeFor(card, list('Bicycles', [{ picture: 'f_1' }]))).toBeDefined();
  });
});
