import { newId } from '@hrizzup/page';
import { shelf } from '@hrizzup/shelf/all';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { browserOn, good, type StudioTested, studioForTests } from '../studio/testing.ts';
import { appOf, serveDoor } from './server.ts';
import type { Schema } from './shape.ts';
import { AT, app as appFor, begun as begunOn, MAIL, PHONE, withClaude } from './testing.ts';
import { INSTRUCTIONS, TOOLS } from './tools.ts';

let studio: StudioTested;
beforeEach(async () => {
  studio = await studioForTests(shelf);
  vi.spyOn(console, 'info').mockImplementation(() => undefined);
});
afterEach(async () => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  await studio.away();
});

const app = (name: string) => appFor(studio, name);
const begun = () => begunOn(studio);
const seenIn = (text: string) => Number(/seen: (\d+)/.exec(text)?.[1]);

describe('the door', () => {
  it('lets an AI in after a tap, which looks, changes, asks and takes back', async () => {
    const { call, id, code, door, poll, page, tap } = await begun();
    expect(door).toMatch(/\/api\/v1\/connect$/);
    expect((await poll()).here).toMatchObject({ soon: true });
    const claude = await app('claude-ai');
    expect((await claude.use('look', { code })).text).toBe(
      'Call open_page first, with the same code.',
    );

    const [opened] = await Promise.all([
      claude.use('open_page', { code: code.toLowerCase() }),
      tap(),
    ]);
    expect(opened.text).toMatch(/^You are in\. seen: 0\n/);
    expect(opened.text).toContain('t_title000 Title');
    expect(opened.text.length).toBeLessThanOrEqual(6_300);
    expect((await poll()).here.ai).toEqual({
      name: 'Claude',
      state: 'here',
      doing: 'reading the page',
    });

    const changed = await claude.use('change', {
      code,
      seen: 0,
      moves: [
        {
          do: 'words',
          on: 't_about000',
          to: 'We bake at night, you eat in the morning.',
          says: 'Finished your sentence',
        },
        { do: 'light', to: 'dusk' },
        { do: 'words', on: 't_nothere0', to: 'x' },
      ],
      next: 'making the menu larger',
    });
    expect(changed.isError).toBe(false);
    expect(changed.text).toMatch(/^seen: 2\. 2 of 3 done\./);
    expect(changed.text).toMatch(/1 done, line 1: Finished your sentence/);
    expect(changed.text).toMatch(/3 not done: /);
    const news = await poll(0);
    expect(news.steps.map((step) => [step.by, step.says])).toEqual([
      [{ who: 'ai', name: 'Claude' }, 'Finished your sentence'],
      [{ who: 'ai', name: 'Claude' }, expect.stringMatching(/./)],
    ]);
    expect(news.here.ai?.doing).toBe('making the menu larger');

    const question = { code, question: 'Which one first?', answers: ['The bread', 'The hours'] };
    const [answer] = await Promise.all([
      claude.use('ask', question),
      (async () => {
        for (;;) {
          const asks = (await poll()).here.ai?.question;
          if (asks) return call('ai.answer', { id, question: asks.id, answer: 'The bread' });
          await new Promise((go) => setTimeout(go, 20));
        }
      })(),
    ]);
    expect(answer.text).toBe('They answered: The bread');

    const undone = await claude.use('undo', { code, seen: 2, line: 2 });
    expect(undone.text).toMatch(/seen: 3/);
    const now = await page();
    expect(now.page.look.light).toBe('day');
    expect(JSON.stringify(now.page.things)).toContain('you eat in the morning');

    good(await call('ai.end', { id }));
    expect(await claude.use('look', { code })).toEqual({
      text: "This code isn't open. Ask them for a new one: in Hrizzup, Your AI.",
      isError: true,
    });
    expect((await poll()).here.ai).toBeUndefined();
  }, 30_000);

  it('does the same call once, however often it comes', async () => {
    const { call, id, code, page, tap } = await begun();
    const claude = await app('Anthropic/ClaudeAI');
    await Promise.all([claude.use('open_page', { code }), tap()]);
    const moves = [{ do: 'own', what: 'words', text: 'One more', where: 'last' }];
    const same = { code, seen: 0, moves };
    const all = await Promise.all([
      claude.use('change', same),
      claude.use('change', same),
      claude.use('change', same),
    ]);
    for (const one of all) expect(one.isError).toBe(false);
    await claude.use('change', same);
    const count = async () =>
      (await page()).page.things.filter((one) => JSON.stringify(one.fill).includes('One more'))
        .length;
    expect(await count()).toBe(1);

    // Their own change after it stays, whatever the AI takes back.
    const { rev, page: now } = await page();
    const mine = now.things.find((one) => JSON.stringify(one.fill).includes('One more'));
    good(
      await call('steps.add', {
        id,
        base: rev,
        steps: [
          {
            ref: newId('step'),
            says: 'Wrote it',
            ops: [{ do: 'set', at: 'things/t_about000/fill/text', to: 'By hand' }],
          },
        ],
      }),
    );
    const late = await claude.use('change', {
      code,
      seen: rev,
      moves: [{ do: 'words', on: 't_about000', to: 'By machine' }],
    });
    expect(late.text).toMatch(/They changed this themselves meanwhile/);
    expect(late.text).toMatch(/Since you last looked they did\n Wrote it/);
    const undo = { code, seen: rev };
    const back = await Promise.all([claude.use('undo', undo), claude.use('undo', undo)]);
    for (const one of back) expect(one.isError).toBe(false);
    const { page: last } = await page();
    expect(last.things.some((one) => one.id === mine?.id)).toBe(false);
    expect(JSON.stringify(last.things)).toContain('By hand');
  }, 30_000);

  it('keeps what a page says apart from what we say, and never tells a phone or a mail address', async () => {
    const { code, tap } = await begun();
    const claude = await app('claude-ai');
    const [opened] = await Promise.all([claude.use('open_page', { code }), tap()]);
    const answers = [
      opened,
      await claude.use('look', { code }),
      await claude.use('look', { code, at: 't_words000' }),
      await claude.use('look', { code, at: 'l_breads00' }),
      await claude.use('ideas', { code }),
      await claude.use('change', {
        code,
        seen: 0,
        moves: [{ do: 'words', on: 'the zeppelin', to: 'x' }],
      }),
    ];
    for (const { text } of answers) {
      const edge = /^----- [2-9A-Z]{4}$/m.exec(text)?.[0] ?? 'none';
      const parts = text.split(`\n${edge}`);
      expect(parts).toHaveLength(3);
      for (const outside of [parts[0], parts[2]])
        expect(outside).not.toMatch(/Ada|We bake|Seeds|Ignore|the first loaf/i);
      expect(text).not.toContain(PHONE);
      expect(text).not.toContain(MAIL);
    }
    expect(opened.text).toMatch(/phone: there/);
    for (const [line] of vi.mocked(console.info).mock.calls) {
      expect(line).toMatch(/^door: [a-z_]+ Claude [\w ]+ \d+$/);
    }
  }, 30_000);

  it('says no to who may not come in', async () => {
    const { call, id, code, tap } = await begun();
    const claude = await app('claude-ai');
    for (const wrong of [undefined, 'K7QP-M3XW-9RTB-6HNC', 'nothing']) {
      expect((await claude.use('open_page', { code: wrong })).isError).toBe(true);
    }
    const [away] = await Promise.all([claude.use('open_page', { code }), tap(false)]);
    expect(away.text).toBe("They said not now. Don't ask again by yourself.");
    expect((await claude.use('open_page', { code })).text).toBe(away.text);
    const other = await app('openai-mcp');
    await Promise.all([other.use('open_page', { code }), tap()]);
    expect((await claude.use('look', { code })).text).toBe(
      'Call open_page first, with the same code.',
    );
    good(await call('ai.rest', { id, on: true }));
    const moves = [{ do: 'light', to: 'night' }];
    expect((await other.use('change', { code, seen: 0, moves })).text).toMatch(
      /rest until they say go on/,
    );
    expect((await other.use('look', { code })).text).toMatch(/seen: 0/);
    good(await call('ai.rest', { id, on: false }));
    expect((await other.use('change', { code, seen: 0, moves })).text).toMatch(/1 of 1 done/);
    // Nobody else's browser can let anybody in.
    const stranger = browserOn(studio.set);
    for (const [name, more] of [
      ['ai.invite', {}],
      ['ai.let', { yes: true }],
      ['ai.end', {}],
      ['ai.paste', { text: '' }],
    ] as const) {
      const answer = await stranger.call(name, { id, ...more } as never);
      expect(answer).toMatchObject({ ok: false, why: 'not-yours' });
    }
  }, 30_000);

  it('says what came of a change: new names, what fell away, colours as they came out', async () => {
    const { code, tap } = await begun();
    const claude = await app('claude-ai');
    await Promise.all([claude.use('open_page', { code }), tap()]);
    const change = async (moves: unknown[]) =>
      (await claude.use('change', { code, seen: 0, moves })).text;
    const moves = [
      { do: 'own', what: 'words', text: 'Ring twice', where: 'below t_words000' },
      { do: 'room', name: 'The oven', with: ['t_about000', 't_list0000'] },
      { do: 'look', colours: ['#e9dfca', '#c9b8a0', '#c8b48a'] },
    ];
    const text = await change(moves);
    expect(text).toMatch(/1 done, line 1: .* · now t_\w+ in b_top00000$/m);
    const room = /2 done.* · now further page (r_\w+) · part b_\w+ \(\w+\) on \1 with /m;
    expect(text).toMatch(room);
    expect(text).toMatch(/2 done.* · b_list0000 went$/m);
    expect(text).toMatch(/3 done.* · now colours #e9dfca( #[0-9a-f]{6}){4}$/m);

    const at = room.exec(text)?.[1] as string;
    const further = (await claude.use('look', { code, at })).text;
    expect(further).toMatch(new RegExp(`Further page ${at} “The oven”, at /the-oven`));
    expect(further).toMatch(/t_about000 Words · “We bake at night\.”/);
    expect(further).not.toContain('t_title000');
    // The same once more: some apps only ever see this answer.
    expect(await change(moves)).toMatch(
      new RegExp(`line 2: .* · now further page ${at} · part b_`),
    );
    await change([{ do: 'look', on: 't_words000', opens: at }]);
    expect((await claude.use('look', { code })).text).toContain(`a tap opens ${at}`);
    expect(
      await change([
        { do: 'away', on: 't_about000' },
        { do: 'away', on: 't_list0000' },
      ]),
    ).toMatch(/2 done.* · now b_\w+ went, with t_about000, t_list0000$/m);
  }, 30_000);

  it('says so when nothing on the shelf is about a word, and finds one of many', async () => {
    const { code, tap } = await begun();
    const claude = await app('claude-ai');
    await Promise.all([claude.use('open_page', { code }), tap()]);
    const find = async (what: object) => (await claude.use('find', { code, ...what })).text;
    const nothing = await find({ for: 'zeppelins', mood: 'funny' });
    expect(nothing).toMatch(/^Nothing on the shelf is about “zeppelins”.* the rest of what you/);
    expect(nothing).toMatch(/^small\/[\w-]+: /m);
    const [one, many] = [await find({ for: 'bakery' }), await find({ for: 'the bakerys' })];
    expect(many).toBe(one);
    expect(one).not.toMatch(/Nothing/);
    // A short word is that word, not the middle of another one.
    const [dj, all] = [await find({ for: 'DJ' }), await find({})];
    expect(dj).toMatch(/^small\/[\w-]+: /m);
    expect(dj).not.toBe(all);
    expect(await find({ for: 'the' })).toMatch(/^Say in a word or two who or what it is for/);
  }, 30_000);

  it('finds things, tells chapters and makes ideas happen', async () => {
    const { code, tap } = await begun();
    const claude = await app('claude-ai');
    await Promise.all([claude.use('open_page', { code }), tap()]);
    const found = await claude.use('find', { code, takes: 'list', for: 'bread', mood: 'zesty' });
    expect(found.text).toMatch(/mood is one of: /);
    const key = /^([\w-]+\/[\w-]+): /m.exec(found.text)?.[1];
    expect(key).toBeDefined();
    const put = await claude.use('change', {
      code,
      seen: 0,
      moves: [{ do: 'put', what: key, from: 'l_breads00', where: 'last' }],
    });
    expect(put.text).toMatch(/1 of 1 done/);
    expect((await claude.use('how', { code, about: 'Letters' })).text).toMatch(/^# Letters\n/);
    expect((await claude.use('how', { code, about: 'cars' })).text).toMatch(
      /There is a chapter on each/,
    );
    const ideas = await claude.use('ideas', { code });
    expect(ideas.text).toMatch(/\{"do":"idea","what":"[0-9a-f]{8}"/);
    // Some ask the person something first; one that doesn't stands within a few turns.
    let idea: string | undefined;
    for (let turn = 1; turn <= 8 && !idea; turn++) {
      const { text } = await claude.use('ideas', { code, turn });
      idea = /\{"do":"idea","what":"[0-9a-f]{8}"\}/.exec(text)?.[0];
    }
    expect(idea).toBeDefined();
    const done = await claude.use('change', {
      code,
      seen: seenIn(ideas.text),
      moves: [JSON.parse(idea as string)],
    });
    expect(done.text).toMatch(/1 of 1 done/);
    const again = await claude.use('ideas', { code, turn: 2 });
    expect(again.text).not.toBe(ideas.text);
  }, 30_000);

  it('is not there on production, before anything is read', async () => {
    vi.stubEnv('VERCEL', '1');
    vi.stubEnv('VERCEL_TARGET_ENV', 'production');
    const request = new Request(AT, { method: 'POST', body: '{}' });
    expect((await serveDoor(request, studio.set)).status).toBe(404);
    expect(request.bodyUsed).toBe(false);
  });

  it('takes one small message at a time, from anywhere', async () => {
    const send = (body: string, headers = {}) =>
      serveDoor(
        new Request(AT, {
          method: 'POST',
          body,
          headers: {
            'content-type': 'application/json',
            accept: 'application/json, text/event-stream',
            ...headers,
          },
        }),
        studio.set,
      );
    expect((await send('[]')).status).toBe(400);
    expect((await send('{')).status).toBe(400);
    expect((await send(`"${'x'.repeat(70_000)}"`)).status).toBe(413);
    const list = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' });
    const answer = await send(list, { origin: 'https://claude.ai', cookie: 'hz_draft=x' });
    expect(answer.status).toBe(200);
    expect(answer.headers.get('cache-control')).toBe('private, no-store');
    expect(answer.headers.get('set-cookie')).toBeNull();
    expect((await serveDoor(new Request(AT), studio.set)).status).toBe(405);
  });

  it('keeps nobody on the line who asks to hear of changes', async () => {
    const listen = {
      jsonrpc: '2.0',
      id: 1,
      method: 'subscriptions/listen',
      params: {
        notifications: { toolsListChanged: true, promptsListChanged: true },
        _meta: {
          'io.modelcontextprotocol/protocolVersion': '2026-07-28',
          'io.modelcontextprotocol/clientInfo': { name: 'x', version: '1' },
          'io.modelcontextprotocol/clientCapabilities': {},
        },
      },
    };
    const answer = await serveDoor(
      new Request(AT, {
        method: 'POST',
        body: JSON.stringify(listen),
        headers: {
          'content-type': 'application/json',
          accept: 'application/json, text/event-stream',
          'mcp-protocol-version': '2026-07-28',
          'mcp-method': 'subscriptions/listen',
        },
      }),
      studio.set,
    );
    expect(answer.status).toBe(200);
    const all = await answer.text();
    expect(all).toContain('subscriptions/acknowledged');
    expect(all).toContain('"resultType":"complete"');
  });
});

describe('what apps are told', () => {
  it('has one type everywhere and nothing some app stumbles over', () => {
    const walk = (at: string, one: Schema) => {
      expect([at, typeof one.type]).toEqual([at, 'string']);
      for (const bad of [
        'anyOf',
        'oneOf',
        'allOf',
        'not',
        '$ref',
        'const',
        'additionalProperties',
        'propertyNames',
      ])
        expect(`${at} ${bad in one}`).toBe(`${at} false`);
      if (one.type === 'array') walk(`${at}[]`, one.items as Schema);
      if (one.type === 'object')
        for (const [name, field] of Object.entries(one.properties as object))
          walk(`${at}.${name}`, field);
    };
    for (const tool of TOOLS) walk(tool.name, tool.input);
    expect(JSON.stringify(TOOLS.map((tool) => tool.input)).length).toBeLessThan(16_000);
    expect(INSTRUCTIONS.length).toBeLessThanOrEqual(512);
  });

  it('keeps its names: apps remember the list they saw first', () => {
    expect(
      TOOLS.map(
        ({ name, reads, input }) =>
          `${name} ${reads ? 'reads' : 'writes'} ${input.required?.join()}`,
      ),
    ).toEqual([
      'open_page reads code',
      'look reads code',
      'find reads code',
      'ideas reads code',
      'how reads code,about',
      'change writes code,seen,moves',
      'ask writes code,question,answers',
      'undo writes code,seen',
    ]);
  });

  it('knows the apps by our own names only', () => {
    const none = new Headers();
    expect(appOf({ params: { clientInfo: { name: 'Anthropic/ClaudeAI' } } }, none)).toBe('Claude');
    expect(appOf(null, new Headers({ 'user-agent': 'openai-mcp/1.0.0' }))).toBe('ChatGPT');
    expect(
      appOf(
        { params: { _meta: { 'io.modelcontextprotocol/clientInfo': { name: 'cursor-vscode' } } } },
        none,
      ),
    ).toBe('Cursor');
    expect(appOf({ params: { clientInfo: { name: '<b>evil</b>' } } }, none)).toBe('Your AI');
  });
});

describe('an AI that can’t come in', () => {
  it('gets everything in one text and its answer goes on the page', async () => {
    const { call, id } = await begun();
    const wish = 'Make it feel like night';
    const { text } = good(await call('ai.text', { id, wish, for: 'paste', most: 12_000 }));
    expect(text.length).toBeLessThanOrEqual(12_000);
    expect(text).toMatch(/\nWhat they want now: Make it feel like night\n/);
    expect(text).toContain('t_about000');
    expect(text).not.toContain(MAIL);
    const free = good(await call('ai.text', { id, wish, for: 'free', most: 9000 }));
    expect(free.text.length).toBeLessThanOrEqual(9000);
    expect(free.text).not.toContain(wish);
    const small = good(await call('ai.text', { id, wish, for: 'paste', most: 4000 }));
    expect(small.text.length).toBeLessThanOrEqual(4000);
    expect(small.text).toContain('t_about000');

    const answer =
      'Sure!\n```json\n{"say":"Night it is.","moves":[{"do":"light","to":"night","says":"Turned the light down"},{"do":"words","on":"t_gone0000","to":"x"}]}\n```';
    // The whole chat copied, our own example in it.
    const back = good(await call('ai.paste', { id, text: `${text}\nChatGPT said: ${answer}` }));
    expect(back.words).toBe('Night it is.');
    expect(back.steps.map((step) => step.says)).toEqual(['Turned the light down']);
    expect(back.left).toHaveLength(1);
    // Nothing of ours is ever taken for an answer, however long the text was that we gave.
    const long = good(await call('ai.text', { id, wish, for: 'paste', most: 40_000 }));
    for (const ours of [text, free.text, small.text, long.text, long.text + text]) {
      expect(good(await call('ai.paste', { id, text: ours })).steps).toEqual([]);
    }
    const none = good(await call('ai.paste', { id, text: "I can't open links." }));
    expect(none).toEqual({ ok: true, steps: [], left: ['There are no changes in this answer.'] });
  });
});

describe('opening hours said without a time zone', () => {
  const zone = 'Europe/London';
  const moves = [{ do: 'fact', fact: 'hours', to: 'Tue-Sat 07:00-14:00', said: 'seven till two' }];
  const text = JSON.stringify({ moves });

  it('are meant in the one their browser runs on', async () => {
    const { call, id, use, page } = await withClaude(studio);
    expect((await use('change', { seen: 1, moves })).text).toMatch(/not done: Say the time zone/);
    good(await call('ai.invite', { id, zone }));
    const told = (await use('change', { seen: 1, moves: [...moves] })).text;
    expect(told).toMatch(/These are hours in Europe\/London\./);
    expect((await page()).page.facts.hours).toMatchObject({ zone });
    // The page's own stays, and is said as well.
    good(await call('ai.invite', { id, zone: 'Asia/Bangkok' }));
    const later = [{ do: 'fact', fact: 'hours', to: 'Tue-Sat 08:00-14:00', said: 'eight now' }];
    expect((await use('change', { seen: 2, moves: later })).text).toMatch(/in Europe\/London\./);
  });

  it('and so are those in a pasted answer', async () => {
    const { call, id } = await begun();
    expect(good(await call('ai.paste', { id, text })).steps).toEqual([]);
    for (const wrong of ['Nowhere/Land', '']) {
      expect(good(await call('ai.paste', { id, text, zone: wrong })).steps).toEqual([]);
    }
    const { steps } = good(await call('ai.paste', { id, text, zone }));
    expect(steps[0]?.ops).toEqual([
      { do: 'set', at: 'facts/hours', to: expect.objectContaining({ zone }) },
    ]);
  });
});

it('asks the store once for twenty polls without news, and never answers a stranger from memory', async () => {
  const { call, id, poll } = await begun();
  const since = vi.spyOn(studio.set.store.steps, 'since');
  const seen = vi.spyOn(studio.set.quick, 'seen');
  await poll();
  for (let i = 0; i < 20; i++) await poll();
  expect(since).toHaveBeenCalledTimes(1);
  good(
    await call('steps.add', {
      id,
      base: 0,
      steps: [{ ref: newId('step'), says: 'x', ops: [{ do: 'set', at: 'name', to: 'Ada' }] }],
    }),
  );
  expect((await poll()).rev).toBe(1);
  seen.mockClear();
  const answer = await browserOn(studio.set).call('steps.since', {
    id,
    rev: 1,
    screen: 's_screen00',
  });
  expect(answer).toMatchObject({ ok: false, why: 'not-yours' });
  expect(seen).not.toHaveBeenCalled();
});
