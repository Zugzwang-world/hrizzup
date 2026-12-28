import { answersSchema, fit as check, textOf } from '@hrizzup/page';
import { shelf } from '@hrizzup/shelf/all';
import { expect, it } from 'vitest';
import { firstPages, type Given, runWay, type Way, ways } from './index.ts';

const [plain] = ways as [Way];

it('makes three pages that are whole, from much or from only a name', () => {
  const said: Given[] = [
    { name: 'Mali' },
    {
      kind: 'business',
      name: 'Bakery',
      loves: 'bread, rain',
      words: 'We bake.',
      link: 'a.example',
    },
  ];
  for (const given of said) {
    const { answers } = runWay(plain, given);
    expect(answersSchema.safeParse(answers).success).toBe(true);
    const pages = firstPages(answers, {}, 1);
    expect(new Set(pages.map((page) => textOf(page.look))).size).toBe(3);
    for (const page of pages) expect(check(page, shelf)).toEqual([]);
  }
});

it('has ways in which every choice leads somewhere', () => {
  for (const way of ways) {
    const ids = new Set(way.asks.map((one) => one.id));
    for (const choice of way.asks.flatMap((one) => one.choices ?? [])) {
      if (choice.goto) expect(ids.has(choice.goto)).toBe(true);
    }
  }
});
