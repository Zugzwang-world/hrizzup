import { describe, expect, it } from 'vitest';
import { apply } from './fixtures/apply.ts';
import { ODD } from './fixtures/odd.ts';
import { SHELF } from './fixtures/shelf.ts';
import { cardFor } from './knowledge/cards.ts';
import { FLOORS, HANDS, LETTER_WAYS, POWERS, TEXTS, TIES } from './knowledge/looks.ts';
import { BOOK, PATTERNS } from './knowledge/patterns.ts';
import { readMoves } from './knowledge/read.ts';
import type { Json, PageLike } from './page.ts';
import { PANEL } from './panel/panel.ts';
import { see } from './see.ts';
import { bindings, take } from './suggest.ts';

const VALUES: Readonly<Record<string, Json>> = {
  list: ['Blue bowl', 'Red bowl'],
  hours: { zone: 'Europe/Vienna', week: [[['09:00', '17:00']]] },
  picture: 'f_answer0000000000',
  sound: 'f_answer0000000001',
  day: '2027-02-03',
  link: 'https://example.com/',
  song: 'https://example.com/song',
};

const PLACES: { page: PageLike; today: string }[] = [
  ...PANEL,
  ...Object.values(ODD).map((make) => ({ page: make(), today: '2027-01-02' })),
];

describe('the book of moves', () => {
  it('holds more than 260 moves, each with a name of its own', () => {
    expect(PATTERNS.length).toBeGreaterThanOrEqual(260);
    expect(new Set(PATTERNS.map((one) => one.id)).size).toBe(PATTERNS.length);
    expect(new Set(PATTERNS.map((one) => one.says)).size).toBe(PATTERNS.length);
    expect(new Set(PATTERNS.map((one) => one.why)).size).toBe(PATTERNS.length);
    for (const { id } of PATTERNS) expect(id).toMatch(/^[a-z][a-z0-9-]{0,46}[a-z0-9]$/);
  });

  it('every move can be carried out somewhere, and leaves a page that holds together', () => {
    const done = new Set<string>();
    for (const { page, today } of PLACES) {
      const seen = see(page, SHELF, today);
      for (const pattern of PATTERNS) {
        for (const way of bindings(pattern, seen, 2)) {
          const bound = Object.fromEntries([...way].map(([name, one]) => [name, one.id]));
          const value = pattern.asks && (VALUES[pattern.asks.takes] ?? 'three small words');
          const idea = { id: pattern.id, pattern: pattern.id, bound, done: pattern.done };
          const taken = take(idea, page, value, { shelf: SHELF });
          if (!taken) continue;
          const after = apply(page, taken.ops);
          expect(after, pattern.id).not.toEqual(page);
          expect(JSON.stringify(taken.ops), pattern.id).not.toMatch(/\{[a-z]+[#*.}]/);
          done.add(pattern.id);
        }
      }
    }
    expect(PATTERNS.map((one) => one.id).filter((id) => !done.has(id))).toEqual([]);
  });

  it('only names what is there: grounds, letterings, hands, powers, elements', () => {
    for (const { id, do: acts, rests } of PATTERNS) {
      for (const act of acts) {
        if (act.act === 'floor') expect(Object.keys(FLOORS), id).toContain(act.to);
        if (act.act === 'letters') expect(LETTER_WAYS, id).toContain(act.way);
        if (act.act === 'hand') expect(HANDS, id).toContain(act.to);
        if (act.act === 'text') expect(TEXTS, id).toContain(act.to);
        if (act.act === 'tie') expect(TIES, id).toContain(act.to);
        if (act.act === 'power') expect(POWERS, id).toContain(act.to);
      }
      for (const { source, id: from } of rests) {
        if (from.startsWith('element/')) expect(cardFor(from.slice(8)), id).toBeDefined();
        if (from.startsWith('rule/')) expect(Number(from.slice(5)), id).toBeLessThanOrEqual(18);
        if (from.startsWith('composition/')) expect(Number(from.slice(12))).toBeLessThanOrEqual(36);
        expect([4, 5]).toContain(source);
      }
    }
  });

  it('asks for something only this person has in more than half of its moves', () => {
    const asking = PATTERNS.filter((one) => one.asks);
    expect(asking.length * 2).toBeGreaterThan(PATTERNS.length);
    for (const { id, asks } of asking) expect(asks?.ask, id).toMatch(/[?.”]$/);
  });

  it('speaks plainly: short lines, no dashes, no words that give a machine away', () => {
    for (const { id, says, why, done } of PATTERNS) {
      expect(says.length, id).toBeLessThanOrEqual(120);
      expect(why.length, id).toBeLessThanOrEqual(150);
      expect(done.length, id).toBeLessThanOrEqual(60);
      expect(`${says} ${why} ${done}`, id).not.toMatch(
        /[—–]|\b(vibe|elevate|unleash|curated|stunning|seamless|vibrant|journey|unique|storytelling|engage|showcase|authentic)\b/i,
      );
    }
  });

  it('refuses a move that isn’t written right', () => {
    const move = (text: string) => () => readMoves(text);
    const three = '\nSay it.\nBecause.\nSaid it';
    expect(move(`a-move on 1 c1\n? nothing\n> hide it${three}`)).toThrow('no sort called nothing');
    expect(move(`a-move on 1 c1\n? words green\n> hide words${three}`)).toThrow(
      'trait called green',
    );
    expect(move(`a-move on 1 c1\n? words\n> explode words${three}`)).toThrow('explode');
    expect(move(`a-move on 1 c1\n? page new ; page still\n> hide it${three}`)).toThrow('one name');
    expect(move(`a-move dance 1 c1\n? words\n> hide words${three}`)).toThrow('verb called dance');
    expect(move(`a-move on 1\n? words\n> hide words${three}`)).toThrow('rests on nothing');
    expect(move('a-move on 1 c1\n? words\n> hide words\nSay it.')).toThrow('three lines');
    expect(move(`a-move on 1 c1 home=moon\n? words\n> hide words${three}`)).toThrow('“moon”');
  });

  it('stays small enough to travel', () => {
    expect(Object.values(BOOK).join('').length).toBeLessThan(110_000);
  });
});
