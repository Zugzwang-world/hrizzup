import { readFileSync } from 'node:fs';
import { contrast } from '@hrizzup/core';
import type { Page, Thing } from '@hrizzup/page';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { tryMet, tryPages } from '@/components/studio/try/pages.ts';
import { tryFiles } from '@/components/studio/try/pictures.ts';
import { coloursOn } from './colours.ts';
import { openAt, openLine, weekLines } from './hours.ts';
import { safeLink } from './links.ts';
import { outsidePlayer } from './players.ts';
import type { SheetProps } from './types.ts';

// next/font is a compiler's job; outside of Next.js its name is enough
vi.mock('next/font/local', () => ({
  default: (from: { src: string | { path: string }[] }) => ({
    style: { fontFamily: typeof from.src === 'string' ? from.src : from.src[0]?.path },
  }),
}));

const { Sheet } = await import('./sheet.tsx');

const drawn = (page: Page, more: Partial<SheetProps> = {}) =>
  renderToStaticMarkup(createElement(Sheet, { page, files: tryFiles, met: tryMet, ...more }));

const withThing = (is: string, fill: Thing['fill']): Page => ({
  ...tryPages.letter,
  things: [{ id: 'x1', band: 'b_letter01', is, ver: 1, fill, look: {} }],
});

describe('a page in its first HTML', () => {
  const html = drawn(tryPages.bench);

  it('has every thing on it, its words, and one heading', () => {
    for (const thing of tryPages.bench.things) expect(html).toContain(`data-thing="${thing.id}"`);
    expect(html).toContain('We talked about lamps for an hour.');
    expect(html).toContain('The red one from the harbour café');
    expect(html.match(/<h1/g)).toHaveLength(1);
  });

  it('asks nothing of anybody else until it is touched', () => {
    expect(html).not.toContain('<iframe');
    expect(html).not.toMatch(/(src|srcset)="https:/i);
  });

  it('shows visitors no question and no hidden thing, and its owner both', () => {
    const page: Page = {
      ...tryPages.letter,
      things: [
        ...tryPages.letter.things,
        {
          id: 'h1',
          band: 'b_letter02',
          is: 'own/words',
          ver: 1,
          fill: { text: 'not yet' },
          look: {},
          hidden: true,
        },
        { id: 'h2', band: 'b_letter02', is: 'own/words', ver: 1, fill: {}, look: {} },
      ],
    };
    const [seen, own] = [drawn(page), drawn(page, { mode: 'edit' })];
    expect(seen).not.toContain('not yet');
    expect(seen).not.toContain('data-ask');
    expect(own).toContain('not yet');
    expect(own).toContain('data-ask="Write what you want to say"');
  });

  it('never lets words become markup', () => {
    for (const is of ['own/title', 'own/words']) {
      const page = withThing(is, { text: '<img src=x onerror=a()>', under: '<b>b</b>' });
      for (const mode of ['show', 'edit', 'still'] as const) {
        expect(drawn(page, { mode })).not.toMatch(/<img|<b>/);
      }
    }
  });

  it('leads only to safe places, and says whose words led there', () => {
    const bad = drawn(withThing('own/link', { to: 'javascript:alert(1)', says: 'Here' }));
    expect(bad).not.toContain('javascript');
    const good = drawn(withThing('own/words', { text: 'See https://example.com/a?b=1.' }));
    expect(good).toContain(
      '<a href="https://example.com/a?b=1" target="_blank" rel="noopener nofollow ugc">example.com/a?b=1</a>.',
    );
  });
});

describe('what a page may lead to', () => {
  it('is another site, mail or a phone', () => {
    expect(safeLink('https://example.com')).toBe('https://example.com/');
    expect(safeLink(' tel:+4420 ')).toBe('tel:+4420');
    for (const bad of [
      'http://example.com',
      'javascript:a()',
      'data:text/html,a',
      '//example.com',
      '/studio',
      7,
      null,
    ]) {
      expect(safeLink(bad)).toBeNull();
    }
  });

  it('is played by its own official player, and only from an address of the right shape', () => {
    const film =
      'https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ?autoplay=1&playsinline=1&rel=0';
    expect(outsidePlayer('https://www.youtube.com/watch?v=aqz-KE-bpKQ&t=3')?.src).toBe(film);
    expect(outsidePlayer('https://youtu.be/aqz-KE-bpKQ')?.src).toBe(film);
    expect(outsidePlayer('https://youtu.be/"><script>')).toBeNull();
    expect(outsidePlayer('https://youtube.com.example.com/watch?v=aqz-KE-bpKQ')).toBeNull();
    expect(
      outsidePlayer('https://open.spotify.com/intl-de/track/4uLU6hMCjMI75M1A2tKUQC?si=1')?.src,
    ).toBe('https://open.spotify.com/embed/track/4uLU6hMCjMI75M1A2tKUQC');
    expect(outsidePlayer('https://example.com/song.mp3')).toBeNull();
  });
});

describe('a page’s colours', () => {
  it('can be read on everything they stand on, whichever five somebody chose', () => {
    let seed = 7;
    const next = () => {
      seed = (seed * 48271) % 2147483647;
      return seed;
    };
    const colour = () => `#${(next() % 0xffffff).toString(16).padStart(6, '0')}`;
    for (let round = 0; round < 400; round += 1) {
      const five: Page['look']['colours'] = [colour(), colour(), colour(), colour(), colour()];
      for (const behind of ['ground', 'paper', 'ink', 'accent', 'second'] as const) {
        const on = coloursOn(five, behind) as Record<string, `#${string}`>;
        const pair = (text: string, ground: string) =>
          contrast(on[text] as `#${string}`, on[ground] as `#${string}`);
        for (const text of ['--words', '--soft', '--link']) {
          expect(pair(text, '--on')).toBeGreaterThanOrEqual(4.5);
        }
        for (const text of ['--card-words', '--card-soft', '--card-link']) {
          expect(pair(text, '--card')).toBeGreaterThanOrEqual(4.5);
        }
        expect(pair('--mark-words', '--mark')).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});

describe('paper that words bring along', () => {
  it('changes every colour of what stands on it at once, wherever it is laid', () => {
    const sheets = ['./sheet.css', '../remix/hold.css'].map((name) =>
      readFileSync(new URL(name, import.meta.url), 'utf8'),
    );
    const papers = sheets
      .join('\n')
      .split('}')
      .filter((rule) => rule.includes('--words: var(--card-words)'));
    expect(papers.length).toBeGreaterThanOrEqual(2);
    for (const paper of papers)
      for (const name of ['soft', 'link'])
        expect(paper).toContain(`--${name}: var(--card-${name})`);
  });
});

describe('opening hours', () => {
  const week: [string, string][][] = [
    [],
    [['10:00', '17:30']],
    [['10:00', '17:30']],
    [],
    [
      ['10:00', '13:00'],
      ['14:00', '19:00'],
    ],
    [['20:00', '02:00']],
    [],
  ];
  it('are said as people write them on a door', () => {
    expect(weekLines(week)).toEqual([
      { days: 'Monday', hours: 'Closed' },
      { days: 'Tuesday and Wednesday', hours: '10:00 to 17:30' },
      { days: 'Thursday', hours: 'Closed' },
      { days: 'Friday', hours: '10:00 to 13:00, 14:00 to 19:00' },
      { days: 'Saturday', hours: '20:00 to 02:00' },
      { days: 'Sunday', hours: 'Closed' },
    ]);
  });
  it('know when they are open, over noon and past midnight', () => {
    expect(openLine(week, 4, 12 * 60)).toBe('Open now, until 13:00');
    expect(openLine(week, 4, 13 * 60 + 30)).toBe('Closed now. Opens today at 14:00');
    expect(openLine(week, 6, 60)).toBe('Open now, until 02:00');
    expect(openLine(week, 6, 180)).toBe('Closed now. Opens Tuesday at 10:00');
    expect(openLine(week, 0, 600)).toBe('Closed now. Opens tomorrow at 10:00');
    expect(openAt([[], [], [], [], [], [], []], 3, 600)).toEqual({ open: false });
  });
});
