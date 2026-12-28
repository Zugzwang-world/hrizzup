import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CHARTER } from '@/lib/brain/charter.ts';
import { PANEL } from '@/lib/brain/package.ts';
import { idOf, live, redisInMemory, told } from '@/lib/brain/testing.ts';

/**
 * The brain's console page and its buttons: "not found" for anyone but an admin, whatever they send, and for an admin every part in
 * its order. What each line says is tested in `lib/brain/view.test.ts`.
 */

const consoleAdmin = vi.fn();
const learnOnce = vi.fn();
vi.mock('@/lib/console.ts', () => ({ consoleAdmin: () => consoleAdmin() }));
vi.mock('@/lib/brain/run.ts', () => ({ learnOnce: (...given: unknown[]) => learnOnce(...given) }));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NOT_FOUND');
  },
}));
const { resetCache } = await import('@/lib/brain/cache.ts');
const { default: BrainPage } = await import('./page.tsx');
const { goBackAction, learnAction, strikeAction, switchAction } = await import('./actions.ts');

const ADMIN = '11111111-2222-4333-8444-555555555555';
const BEFORE = { refused: null };
let asked: { text: string; values: unknown[] }[];
let answer: { told: ReturnType<typeof told>; live: ReturnType<typeof live> } | Error;
beforeEach(() => {
  asked = [];
  answer = { told: told(), live: live() };
  const query = async (text: string, values: unknown[] = []) => {
    if (!text.includes('brain.')) return { rows: [] };
    asked.push({ text, values });
    if (answer instanceof Error) throw answer;
    return { rows: [answer] };
  };
  const pool = { connect: async () => ({ query, release: () => {} }) };
  consoleAdmin.mockResolvedValue({ account: ADMIN, pool });
  resetCache(redisInMemory());
});
afterEach(() => {
  resetCache();
  vi.clearAllMocks();
});

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
};
const drawn = async () => renderToStaticMarkup(await BrainPage());

/** The page without its pictures: a drawn page has headings of its own, and every picture is hidden from whoever reads the page. */
function withoutPictures(html: string): string {
  let rest = html;
  for (
    let at = rest.indexOf('data-testid="brain-still"');
    at >= 0;
    at = rest.indexOf('data-testid="brain-still"')
  ) {
    const start = rest.lastIndexOf('<div', at);
    let depth = 0;
    let end = start;
    for (const tag of rest.slice(start).matchAll(/<(\/?)div\b/g)) {
      depth += tag[1] ? -1 : 1;
      if (depth === 0) {
        end = start + (tag.index ?? 0) + '</div>'.length;
        break;
      }
    }
    rest = rest.slice(0, start) + rest.slice(end);
  }
  return rest;
}

describe('anybody but an admin', () => {
  it('finds no page, and no button that does anything', async () => {
    consoleAdmin.mockResolvedValue(null);
    await expect(BrainPage()).rejects.toThrow('NOT_FOUND');
    await expect(learnAction()).rejects.toThrow('NOT_FOUND');
    for (const action of [strikeAction, goBackAction, switchAction]) {
      for (const sent of [form({}), form({ way: idOf(0), struck: 'yes', version: '2', on: 'no' })])
        await expect(action(BEFORE, sent)).rejects.toThrow('NOT_FOUND');
    }
    expect(asked).toEqual([]);
    expect(learnOnce).not.toHaveBeenCalled();
  });
});

describe('the page', () => {
  it('has one heading, then its parts in their order, the charter last', async () => {
    const html = withoutPictures(await drawn());
    expect(html.match(/<h1/g)).toHaveLength(1);
    const headings = [...html.matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map(([, text]) =>
      text?.replace(/<[^>]+>/g, '').replaceAll('&#x27;', "'"),
    );
    expect(headings).toEqual([
      'New ways it found',
      'How alike pages are',
      'What came in, what was refused',
      'Versions',
      'Learn now, or switch it off',
      "The brain's charter",
    ]);
    expect(CHARTER).toContain('1.4 It is plain code');
    expect(html).toContain('1.4 It is plain code');
  });

  it('3.5 shows each way on pages we made up, with the page’s name, the line, the reason and a picture before and after', async () => {
    const html = await drawn();
    expect(html).toContain('none is anybody’s page');
    const lists = html.split('data-testid="brain-examples"').slice(1);
    expect(lists.length).toBeGreaterThan(0);
    const names = PANEL.map(({ page }) => page.name.replaceAll("'", '&#x27;'));
    for (const list of lists) {
      const first = list.split('</li>')[0] ?? '';
      expect(
        names.some((name) => first.includes(`>${name}</p>`)),
        first.slice(0, 200),
      ).toBe(true);
      expect(first).toContain('Because: ');
    }
    // Pictures: before and after, hidden from whoever reads the page, and nothing in them can be pressed.
    const pictures = html.match(/<div[^>]*data-testid="brain-still"[^>]*>/g) ?? [];
    expect(pictures.length).toBeGreaterThanOrEqual(2);
    for (const one of pictures)
      expect(one).toMatch(/aria-hidden="true"[^>]*inert|inert[^>]*aria-hidden="true"/);
    expect(html).toContain('>Before</figcaption>');
    expect(html).toContain('>After</figcaption>');
  });

  it('asks before striking, going back and switching off: the page has no button that does it', async () => {
    const html = await drawn();
    for (const first of ['Strike it', 'Go back to this one', 'Switch learning off']) {
      expect(html).toContain(`>${first}</button>`);
    }
    expect(html).not.toMatch(/Yes, (strike|go back|switch)/);
    expect(html).toContain('>Learn now</button>');
  });

  it('offers to go on when somebody went back, to bring back what was struck and to switch on', async () => {
    const at = '2026-12-28T10:00:00+00:00';
    answer = {
      told: told({ on: false, held: 2, struck: [{ way: idOf(1), at }] }),
      live: live({ version: null, knowledge: null }),
    };
    const html = await drawn();
    for (const label of ['Go on learning', 'Bring it back', 'Switch learning on']) {
      expect(html).toContain(`>${label}</button>`);
    }
    expect(html).toContain('None while learning is switched off.');
  });

  it('is whole before anybody published', async () => {
    answer = {
      told: told({ versions: [], arrivals: [], refusals: [], begun_at: null }),
      live: live({ version: null, knowledge: null }),
    };
    const html = await drawn();
    expect(html).toContain('I know what we studied, nothing from people yet.');
    for (const line of ['None yet.', 'Too few pages to say.', 'Nothing in the last thirty days.']) {
      expect(html).toContain(line);
    }
  });
});

describe('the buttons', () => {
  it('send what they say', async () => {
    expect(await strikeAction(BEFORE, form({ way: idOf(0), struck: 'yes' }))).toEqual(BEFORE);
    await strikeAction(BEFORE, form({ way: idOf(0), struck: 'no' }));
    await goBackAction(BEFORE, form({ version: '2' }));
    await goBackAction(BEFORE, form({ version: '' }));
    await switchAction(BEFORE, form({ on: 'no' }));
    await switchAction(BEFORE, form({ on: 'yes' }));
    expect(asked.map(({ values }) => values)).toEqual([
      [idOf(0), true],
      [idOf(0), false],
      [2],
      [null],
      [false],
      [true],
    ]);
  });

  it('say how a run ended', async () => {
    const pressed = async (run: unknown) => {
      learnOnce.mockResolvedValue(run);
      return learnAction();
    };
    expect(await pressed({ version: 5, passed: true })).toEqual({
      refused: null,
      saved: 'Version 5 is made, and it passed its exam.',
    });
    expect((await pressed({ version: 6, passed: false })).saved).toContain('What was live stays.');
    for (const why of ['off', 'running', 'not yet', 'late', 'preview', 'broken']) {
      expect((await pressed({ version: null, why })).refused, why).toMatch(/^[A-Z].*\.$/);
    }
  });

  it('say in a line what the database refuses, and throw what is ours to fix', async () => {
    const failing = (code: string) => {
      answer = Object.assign(new Error('from the database'), { code });
      return goBackAction(BEFORE, form({ version: '1' }));
    };
    expect(await failing('P0002')).toEqual({ refused: 'This version can’t come back any more.' });
    expect((await failing('22P02')).refused).toContain('Reload the page');
    expect((await failing('55P03')).refused).toContain('busy');
    await expect(failing('42703')).rejects.toThrow('from the database');
  });
});
