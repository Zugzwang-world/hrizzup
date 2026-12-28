import { clean, keysOf, type Switches, shown } from '@hrizzup/page';
import { random } from '@hrizzup/page/testing';
import { shelf } from '@hrizzup/shelf/all';
import { describe, expect, it } from 'vitest';
import { fullPage, hiddenBy, type Token } from './full-page.ts';

/** The page the byte check publishes, looked at without a server: what its links hide by the plain reading is what `shown` takes out. */
describe('the full page', () => {
  it('loses every word its links hide, over many pages and links', () => {
    let hidden = 0;
    for (let seed = 1; seed <= 60; seed += 1) {
      const r = random(seed);
      const { page, tokens } = fullPage(seed);
      const keys = keysOf(page);
      for (const news of ['show', 'hide'] as const) {
        const hide = [...keys, 'prices', 'reach'].filter(() => r.chance(0.3));
        const show = news === 'show' ? [] : keys.filter((key) => !hide.includes(key));
        const link: Switches = { show, hide, news };
        const seen = JSON.stringify(shown(page, link, shelf));
        const never = hiddenBy(link, tokens);
        hidden += never.length;
        expect(
          never.filter((one) => seen.includes(one)),
          `seed ${seed}, ${news}`,
        ).toEqual([]);
      }
    }
    expect(hidden).toBeGreaterThan(20_000);
  });

  it('holds every one of its words, and shows them all when nothing is off', () => {
    for (let seed = 1; seed <= 20; seed += 1) {
      const { page, tokens } = fullPage(seed);
      const whole = JSON.stringify(clean(page));
      expect(tokens.filter((one) => !whole.includes(one.says))).toEqual([]);
      const link: Switches = { show: ['gift'], hide: [], news: 'show' };
      const seen = JSON.stringify(shown(page, link, shelf));
      const lost = tokens.filter((one) => one.needs !== null && !seen.includes(one.says));
      // Only a list that nothing was filled from, or what an element doesn't draw of its lines, stays behind.
      const isLine = ({ needs }: Token) => needs?.some((key) => key.startsWith('l_')) ?? false;
      expect(
        lost.filter((one) => !isLine(one)),
        `seed ${seed}`,
      ).toEqual([]);
    }
  });
});
