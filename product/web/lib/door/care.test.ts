import { clean, type ElementRecord, newId } from '@hrizzup/page';
import { shelf } from '@hrizzup/shelf/all';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Refusal } from '../studio/refusal.ts';
import { browserOn, good, type StudioTested, studioForTests } from '../studio/testing.ts';
import { app, bakery, begun, PHONE, withClaude } from './testing.ts';

/** What the door must never do, tried on it. */
let studio: StudioTested;
beforeEach(async () => {
  studio = await studioForTests(shelf);
  vi.spyOn(console, 'info').mockImplementation(() => undefined);
});
afterEach(async () => {
  vi.restoreAllMocks();
  await studio.away();
});

const HAND = [{ do: 'set', at: 'things/t_about000/fill/text', to: 'By hand' }];
const MACHINE = [{ do: 'words', on: 't_about000', to: 'By machine' }];
/** Once, right after the door has read the page. */
function meanwhile(event: () => Promise<unknown>) {
  const { pages } = studio.set.store;
  const open = pages.open.bind(pages);
  const spy = vi.spyOn(pages, 'open').mockImplementation(async (...asked) => {
    const answer = await open(...asked);
    spy.mockRestore();
    await event();
    return answer;
  });
}

describe('what the person changed by hand', () => {
  it('stays, also when it came while the AI was at work', async () => {
    const { use, hand, text } = await withClaude(studio);
    meanwhile(() => hand(HAND));
    const late = await use('change', { seen: 0, moves: [...MACHINE, { do: 'light', to: 'dusk' }] });
    expect(late.text).toMatch(/1 of 2 done/);
    expect(late.text).toMatch(/1 not done: They changed this themselves meanwhile/);
    expect(late.text).toMatch(/Since you last looked they did\n Wrote it/);
    expect(await text('t_about000')).toBe('By hand');
    // It has been told now, so the same with the new number is a wish of theirs.
    const seen = Number(/seen: (\d+)/.exec(late.text)?.[1]);
    expect((await use('change', { seen, moves: MACHINE })).text).toMatch(/1 of 1 done/);
    expect(await text('t_about000')).toBe('By machine');

    meanwhile(() => hand(HAND));
    const back = await use('undo', { seen: seen + 1 });
    expect(back.text).toMatch(/wasn't done: What it touched was changed just now/);
    expect(await text('t_about000')).toBe('By hand');
  }, 30_000);

  it.each([[999], [-1], [0.5], ['latest'], [undefined], [null]])(
    'stays when the AI says it has seen %s',
    async (seen) => {
      const { use, hand, text } = await withClaude(studio);
      await hand(HAND);
      // Some apps send a call once more, word for word.
      for (let turn = 0; turn < 2; turn++) {
        const late = await use('change', { seen, moves: MACHINE });
        expect(late.text).toMatch(/They changed this themselves meanwhile/);
      }
      await hand([{ ...HAND[0], to: 'By hand, once more' }]);
      const both = [1, 2].map(() => use('change', { seen, moves: [...MACHINE, ...MACHINE] }));
      for (const { text: said } of await Promise.all(both)) expect(said).toMatch(/0 of 2 done/);
      expect(await text('t_about000')).toBe('By hand, once more');
    },
    30_000,
  );

  it('stays when the same is sent again after something went wrong here, and a tap isn’t lost by it', async () => {
    const { use, hand, text, poll, call, id } = await withClaude(studio);
    const asked = use('ask', { question: 'Which one first?', answers: ['The bread', 'The hours'] });
    const question = await vi.waitFor(async () => {
      const found = (await poll()).here.ai?.question;
      if (!found) throw new Error('not asked yet');
      return found;
    });
    await hand(HAND);
    const moves = [...MACHINE, { do: 'words', on: 't_title000', to: 'New' }];
    const hold = vi.spyOn(studio.set.store.pages, 'hold').mockImplementationOnce(async () => {
      throw new Refusal('busy', 'Many at once.');
    });
    // It counts for what it has been told by now, however high its number.
    const sent = { seen: 99, moves };
    expect((await use('change', sent)).text).toBe('Try again in a moment.');
    hold.mockRestore();
    const again = await use('change', sent);
    expect(again.text).toMatch(/1 of 2 done/);
    expect(again.text).toMatch(/Since you last looked they did\n Wrote it/);
    expect(await text('t_about000')).toBe('By hand');
    // Once it has looked, the same words are a wish that knows of theirs.
    const seen = Number((await use('look')).text.match(/seen: (\d+)/)?.[1]);
    expect((await use('change', { seen, moves: MACHINE })).text).toMatch(/1 of 1 done/);
    expect(await text('t_about000')).toBe('By machine');
    good(await call('ai.answer', { id, question: question.id, answer: 'The bread' }));
    expect((await asked).text).toMatch(/They answered: The bread/);
  }, 30_000);

  it('is told with every new number', async () => {
    const { use, hand, page } = await withClaude(studio);
    await use('change', { seen: 0, moves: [{ do: 'light', to: 'dusk' }] });
    for (const [n, [tool, args]] of (
      [
        ['ideas', {}],
        ['change', { seen: 0, moves: [{ do: 'light', to: 'dusk' }] }],
        ['undo', { seen: 0 }],
        ['look', {}],
      ] as const
    ).entries()) {
      await hand([{ do: 'set', at: 'line', to: `Line ${n}` }], `Line ${n} by hand`);
      const { text } = await use(tool, args);
      expect(text).toMatch(new RegExp(`seen: ${(await page()).rev}\\b`));
      expect(text).toContain(`Line ${n} by hand`);
    }
  }, 30_000);

  it('stays when a hundred other changes came after it', async () => {
    const { call, id, use, hand, text, page } = await withClaude(studio);
    await hand(HAND);
    const steps = Array.from({ length: 101 }, (_, i) => ({
      ref: newId('step'),
      says: 'Tried a line',
      ops: [{ do: 'set' as const, at: 'line', to: `Line ${i}` }],
      by: { who: 'ai' as const, name: 'ChatGPT' },
    }));
    good(await call('steps.add', { id, base: (await page()).rev, steps }));
    const late = await use('change', { seen: 0, moves: MACHINE });
    expect(late.text).toMatch(/1 not done: /);
    expect(await text('t_about000')).toBe('By hand');
  }, 30_000);
});

describe('what isn’t its own', () => {
  it('takes back only its own turns', async () => {
    const { call, id, use, page } = await withClaude(studio);
    for (const by of [
      { who: 'ai' as const, name: 'ChatGPT' },
      { who: 'ai' as const, name: 'Claude' },
    ]) {
      const step = { ref: newId('step'), says: 'Pasted', of: newId('turn'), by };
      const ops = [{ do: 'set' as const, at: 'line', to: `From ${by.name}` }];
      good(await call('steps.add', { id, base: 0, steps: [{ ...step, ops }] }));
    }
    await use('look');
    expect((await use('undo', { seen: 2 })).text).toMatch(/nothing of yours to take back/);
    expect((await use('undo', { seen: 2, line: 1 })).text).toMatch(/no line 1 of yours/);
    expect((await page()).page.line).toBe('From Claude');
  }, 30_000);

  it('never reaches another page, publishing or what a core element does', async () => {
    const release: ElementRecord = {
      key: 'core/release',
      version: 1,
      plug: 1,
      name: 'Release',
      says: 'A record that comes out',
      remix: 'look',
      fill: { title: { kind: 'text', ask: 'What is it called?', max: 80 } },
      look: {},
      starts: ['title'],
      about: ['fill.title'],
      recipes: [],
    };
    await studio.away();
    studio = await studioForTests({
      get: (is, ver) => (is === 'core/release' ? release : shelf.get(is, ver)),
    });
    const { use, page, call, id } = await withClaude(studio);
    const core = {
      id: 't_core0000',
      band: 'b_top00000',
      is: 'core/release',
      ver: 1,
      fill: { title: 'Night bread' },
      look: {},
    };
    const ops = [{ do: 'add' as const, in: 'things', one: core }];
    good(await call('steps.add', { id, base: 0, steps: [{ ref: newId('step'), says: 'x', ops }] }));
    const other = browserOn(studio.set);
    const theirs = good(await other.call('page.start', { page: clean(bakery()) }));
    await use('look');
    const { rev } = await page();
    const moves = [
      { do: 'words', on: 't_core0000', to: 'Mine now' },
      { do: 'words', on: 't_core0000', field: 'title', to: 'Mine now' },
      { do: 'publish' },
      { do: 'words', on: theirs.id, to: 'x' },
      { do: 'look', on: 't_about000', opens: 'javascript:alert(1)' },
    ];
    const answer = await use('change', { seen: rev, moves });
    expect(answer.text).toMatch(/ 0 of 5 done/);

    const after = await page();
    expect(after.rev).toBe(rev);
    expect(good(await other.call('page.get', { id: theirs.id })).rev).toBe(0);
    const names = (await (await app(studio, 'claude-ai')).client.listTools()).tools;
    expect(names.map((one) => one.name).join(' ')).not.toMatch(/publish|send|message|share|hand/);
  }, 30_000);
});

describe('their phone and mail', () => {
  it('never leave, however they are written and wherever a text is cut', async () => {
    const { use, hand } = await withClaude(studio);
    const long = 'We bake through the night and sell what is left at noon. '.repeat(2);
    const written = [
      'Call 020 7946 0958 (9-17)',
      'or 020 7946 0958 10-18h',
      'or 020–7946–0958',
      '+44 (0)20 7946 0958',
      '442079460958',
      `${long.slice(0, 104)} 020 7946 0958`,
      `${long.slice(0, 106)} ada@bread.example`,
      `${long.slice(0, 46)} ada@bread.example`,
    ];
    await hand(
      written.map((text, i) => ({
        do: 'add',
        in: 'things',
        one: {
          id: `t_more000${i}`,
          band: 'b_top00000',
          is: 'own/words',
          ver: 1,
          fill: { text },
          look: {},
        },
      })),
    );
    const answers = [
      await use('look'),
      await use('open_page'),
      await use('ideas'),
      ...(await Promise.all(written.map((_, i) => use('look', { at: `t_more000${i}` })))),
    ];
    for (const { text } of answers) {
      expect(text).not.toMatch(/0958|7946|bread\.|ada@/);
      expect(text).not.toContain(PHONE);
    }
  }, 30_000);
});

describe('what they are reached by, in a sentence an AI tidies', () => {
  const SAID = 'write to ada@bread.example or call 020 7946 0958 ok';

  it('stays what it was, through the door and in a pasted answer', async () => {
    const { use, hand, text, call, id, page } = await withClaude(studio);
    await hand([{ do: 'set', at: 'things/t_about000/fill/text', to: SAID }]);
    const read = (await use('look', { at: 't_about000' })).text;
    const seen = Number(read.match(/seen: (\d+)/)?.[1]);
    const line = read.match(/write to \(.*?\) or call \(.*?\)/)?.[0] ?? '';
    expect(line).not.toBe('');
    expect(read).toMatch(/Write them as they are, and the real one stands there/);
    const tidy = { do: 'words', on: 't_about000', to: `Hello! ${line}.` };
    expect((await use('change', { seen, moves: [tidy] })).text).toMatch(/1 of 1 done/);
    expect(await text('t_about000')).toBe(
      'Hello! write to ada@bread.example or call 020 7946 0958.',
    );
    const pasted = JSON.stringify({ moves: [{ ...tidy, to: `Yes, ${line}` }] });
    const back = good(await call('ai.paste', { id, text: pasted }));
    expect(back).toMatchObject({ left: [] });
    expect(JSON.stringify(back.steps)).toContain('Yes, write to ada@bread.example or call 020');

    const { rev } = await page();
    const gone = { ...tidy, to: 'Write to (another mail address)' };
    const answer = await use('change', { seen: rev, moves: [gone] });
    expect(answer.text).toMatch(/0 of 1 done/);
    expect(answer.text).toMatch(/none by that name is on the page/);
  }, 30_000);
});

describe('a change that does not say what it has seen', () => {
  it('leaves what they did by hand, even with a look on its way beside it', async () => {
    const { use, hand, text } = await withClaude(studio);
    await use('look');
    const moves = [{ do: 'words', on: 't_about000', to: 'By the machine' }];
    for (let n = 0; n < 4; n++) {
      await hand([{ do: 'set', at: 'things/t_about000/fill/text', to: `By hand ${n}` }]);
      const [, answer] = await Promise.all([use('look'), use('change', { moves })]);
      expect(answer.text).toMatch(/0 of 1 done/);
      expect(await text('t_about000')).toBe(`By hand ${n}`);
    }
    const said = (await use('change', { moves })).text;
    const seen = Number(said.match(/with seen (\d+)/)?.[1]);
    expect((await use('change', { seen, moves })).text).toMatch(/1 of 1 done/);
  }, 30_000);
});

describe('many at once', () => {
  it('serves twenty calls that come together', async () => {
    const { use } = await withClaude(studio);
    const all = await Promise.all(Array.from({ length: 20 }, () => use('look')));
    expect(all.filter((one) => one.isError)).toEqual([]);
  }, 30_000);

  it('tells both of two same questions the answer', async () => {
    const { use, poll, call, id } = await withClaude(studio);
    const asks = { question: 'Which one first?', answers: ['The bread', 'The hours'] };
    const tap = async () => {
      for (;;) {
        const question = (await poll()).here.ai?.question;
        if (question) return call('ai.answer', { id, question: question.id, answer: 'The bread' });
        await new Promise((go) => setTimeout(go, 20));
      }
    };
    const [one, two] = await Promise.all([use('ask', asks), use('ask', asks), tap()]);
    expect([one.text, two.text]).toEqual(['They answered: The bread', 'They answered: The bread']);
    expect((await use('look')).text).not.toContain('They answered');
  }, 30_000);

  it('goes on waiting for a tap when one read fails', async () => {
    const { use, poll, call, id } = await withClaude(studio);
    const { quick } = studio.set;
    const read = quick.read.bind(quick);
    let fails = 0;
    const spy = vi.spyOn(quick, 'read').mockImplementation(async (name) => {
      if (fails > 0 && fails-- > 0) throw new Error('slow');
      return read(name);
    });
    const waiting = use('ask', { question: 'Which one?', answers: ['The bread', 'The hours'] });
    for (;;) {
      const question = (await poll()).here.ai?.question;
      if (question) {
        fails = 1;
        while (fails > 0) await new Promise((go) => setTimeout(go, 20));
        await call('ai.answer', { id, question: question.id, answer: 'The hours' });
        break;
      }
      await new Promise((go) => setTimeout(go, 20));
    }
    expect((await waiting).text).toBe('They answered: The hours');
    spy.mockRestore();
  }, 30_000);

  it('writes nothing once it was sent away', async () => {
    const { use, call, id, page } = await withClaude(studio);
    await use('change', { seen: 0, moves: [{ do: 'light', to: 'night' }] });
    meanwhile(() => call('ai.end', { id }));
    expect((await use('undo', { seen: 1 })).text).toMatch(/isn't open/);
    expect((await page()).rev).toBe(1);
  }, 30_000);
});

it('speaks the newest protocol too, and shows twelve moves on a second screen within a second', async () => {
  const { id, code, tap, call } = await begun(studio);
  const chat = await app(studio, 'openai-mcp', '2026-07-28');
  const [opened] = await Promise.all([chat.use('open_page', { code }), tap()]);
  expect(opened.text).toMatch(/^You are in\. seen: 0/);
  expect((await chat.client.listTools()).tools).toHaveLength(8);
  let rev = 0;
  for (let turn = 0; turn < 2; turn++) {
    const moves = Array.from({ length: 6 }, (_, i) => ({
      do: 'own',
      what: 'words',
      text: `Loaf ${turn}${i}`,
      where: 'last',
    }));
    const answer = await chat.use('change', { code, seen: rev, moves });
    expect(answer.text).toMatch(/6 of 6 done/);
    const at = performance.now();
    const news = good(await call('steps.since', { id, rev, screen: 's_second00' }));
    expect(news.steps.map(({ by }) => by.name)).toEqual(Array(6).fill('ChatGPT'));
    expect(performance.now() - at).toBeLessThan(1000);
    rev = news.rev;
  }
  expect(rev).toBe(12);
}, 30_000);
