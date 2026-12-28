import {
  apply,
  clean,
  emptyPage,
  LIMITS,
  newId,
  type Op,
  type Page,
  type Step,
  textOf,
} from '@hrizzup/page';
import sharp from 'sharp';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { calls } from './calls/index.ts';
import { DRAFT_COOKIE, handle, hashOf } from './handle.ts';
import { Refusal } from './refusal.ts';
import {
  asked,
  browserOn,
  good,
  isOnDatabase,
  type StudioTested,
  studioForTests,
} from './testing.ts';

let studio: StudioTested;
beforeEach(async () => {
  studio = await studioForTests();
});
afterEach(async () => {
  await studio.away();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const thing = (id: string, text: string, y = 40) => ({
  id,
  band: 'b_oneoneone',
  is: 'own/words',
  ver: 1,
  fill: { text: text },
  look: {},
  at: { phone: { x: 24, y, w: 300, h: 60, r: 0 } },
});
const add = (id: string, text: string, y?: number): Op => ({
  do: 'add',
  in: 'things',
  one: thing(id, text, y),
});
const start = (): Page =>
  clean({
    ...emptyPage('person', 'Ada'),
    bands: [{ id: 'b_oneoneone', room: '', way: 'free' }],
    things: [thing('t_first000', 'Hello'), thing('t_second00', 'Only for some', 120)],
  });
const step = (ops: Op[], says = 'Changed', ref = newId('step')) => ({ ref, says, ops });
const name = (to: string): Op => ({ do: 'set', at: 'name', to });

async function begun(page = start()) {
  const browser = browserOn(studio.set);
  const { id } = good(await browser.call('page.start', { page }));
  return { ...browser, id };
}
const no = async (answer: Promise<{ ok: boolean }>) => {
  const { ok, why, says } = (await answer) as { ok: boolean; why?: string; says?: string };
  expect(ok).toBe(false);
  expect(says).toMatch(/^[A-Z].*\.$/);
  return why;
};

describe('the door', () => {
  const ask = (what: string, body: unknown, headers?: Record<string, string>) =>
    handle(asked(what, body, headers), what, studio.set);

  it('is not there on production, before anything is read', async () => {
    vi.stubEnv('VERCEL', '1');
    vi.stubEnv('VERCEL_TARGET_ENV', 'production');
    const request = asked('page.mine', {});
    const response = await handle(request, 'page.mine', studio.set);
    expect(response.status).toBe(404);
    expect(request.bodyUsed).toBe(false);
  });

  it('knows its own calls and nothing else', async () => {
    for (const what of ['nothing', 'constructor', '__proto__', 'page']) {
      expect((await ask(what, {})).status, what).toBe(404);
    }
  });

  it('takes no write from another site, nothing too big and nothing it can’t read', async () => {
    const other = { origin: 'https://example.com', 'sec-fetch-site': 'cross-site' };
    expect((await ask('page.mine', {}, other)).status).toBe(403);
    expect((await ask('page.mine', '{')).status).toBe(400);
    expect((await ask('page.mine', { far: 'x'.repeat(1024 * 1024) })).status).toBe(413);
    // However long it says it is.
    const lying = new Request('http://localhost:3000/api/studio/page.mine', {
      method: 'POST',
      headers: { 'content-length': '2' },
      body: 'x'.repeat(1024 * 1024 + 1),
    });
    expect((await handle(lying, 'page.mine', studio.set)).status).toBe(413);
  });

  it('is never kept, and says where a field is wrong', async () => {
    const response = await ask('page.mine', { extra: 1 });
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('private, no-store');
    expect(await response.json()).toMatchObject({ ok: false, why: 'shape' });
    const wrong = await ask('steps.add', { id: 'nobody', base: 0, steps: [] });
    expect(await wrong.json()).toMatchObject({ says: "This can't be read: id." });
  });

  it('says that it broke without saying what somebody wrote', async () => {
    const said = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.spyOn(studio.set.store.pages, 'list').mockRejectedValue(new Error('private words'));
    const response = await ask('page.mine', {});
    expect(await response.json()).toMatchObject({ ok: false, why: 'broken' });
    expect(JSON.stringify(said.mock.calls)).not.toContain('private words');
  });

  it('answers in plain words what isn’t built yet, to those who may ask', async () => {
    const { call, id } = await begun();
    expect(await no(call('wall.get', {}))).toBe('not-here');
    expect(await no(call('ai.invite', { id }))).toBe('not-here');
    expect(await no(browserOn(studio.set).call('ai.invite', { id }))).toBe('not-yours');
    expect(await no(browserOn(studio.set, { hz_account: 'none' }).call('talk.pile', {}))).toBe(
      'sign-in',
    );
  });

  it.skipIf(isOnDatabase)('gives a browser one secret, and keeps only its hash', async () => {
    const response = await ask('page.start', { page: start() });
    const cookie = response.headers.get('set-cookie') ?? '';
    expect(cookie).toMatch(
      /^hz_draft=[\w-]{43}; Path=\/; Max-Age=1209600; HttpOnly; SameSite=Lax$/,
    );
    const secret = cookie.slice('hz_draft='.length, cookie.indexOf(';'));
    const browser = browserOn(studio.set, { [DRAFT_COOKIE]: secret });
    expect(good(await browser.call('page.mine', {})).pages).toHaveLength(1);
    good(await browser.call('page.start', { page: start() }));
    expect(browser.jar.get(DRAFT_COOKIE)).toBe(secret);
    const { readdirSync, readFileSync } = await import('node:fs');
    const folder = studio.folder;
    const kept = readdirSync(`${folder}/pages`).map((file) =>
      readFileSync(`${folder}/pages/${file}`, 'utf8'),
    );
    expect(kept).toHaveLength(2);
    expect(kept.join('')).not.toContain(secret);
    expect(kept.join('')).toContain(hashOf(secret));
  });
});

describe('a page', () => {
  it('starts, and is there for its owner alone', async () => {
    const { call, id } = await begun();
    const got = good(await call('page.get', { id }));
    expect(got).toMatchObject({ id, rev: 0, steps: [], address: null, claimed: true });
    expect(textOf(got.page)).toBe(textOf(start()));
    const other = browserOn(studio.set);
    good(await other.call('page.start', { page: start() }));
    for (const what of [
      other.call('page.get', { id }),
      other.call('steps.add', { id, base: 0, steps: [step([name('Mine')])] }),
      other.call('steps.since', { id, rev: 0, screen: 's_screen00' }),
      other.call('steps.list', { id }),
      other.call('steps.undo', { id, base: 0, n: 1 }),
      other.call('files.send', {
        id,
        file: newId('file'),
        sort: 'picture',
        bytes: 1,
        type: 'image/png',
      }),
      other.call('docs.add', { id, body: {} }),
      other.call('links.list', { id }),
      other.call('links.make', { id, name: 'Mine' }),
      other.call('page.publish', { id }),
      other.call('page.versions', { id }),
      other.call('page.back', { id, base: 0, v: 1 }),
    ]) {
      expect(await no(what)).toBe('not-yours');
    }
    expect(await no(call('page.get', { id: newId('page') }))).toBe('gone');
  });

  it('can’t start with what the check stops', async () => {
    const { call } = browserOn(studio.set);
    const page = start();
    page.things[0] = { ...thing('t_first000', 'Hello'), is: 'test/nowhere' };
    expect(await no(call('page.start', { page }))).toBe('gone');
    expect(await no(call('page.start', { page: {} as Page }))).toBe('shape');
    expect(good(await call('page.mine', {})).pages).toEqual([]);
  });

  // Publishing and links come to the database with its next change.
  it.skipIf(isOnDatabase)('is all there after a restart', async () => {
    const { call, id, jar } = await begun();
    good(await call('steps.add', { id, base: 0, steps: [step([name('Ada L')])] }));
    good(await call('page.publish', { id, name: 'ada' }));
    const after = browserOn(studio.open(), Object.fromEntries(jar));
    expect(good(await after.call('page.get', { id }))).toMatchObject({ rev: 1, claimed: true });
    expect(good(await after.call('page.read', { name: 'ada' })).page.name).toBe('Ada L');
  });
});

describe('steps', () => {
  it('counts on from the newest page, whatever page they were made on', async () => {
    const { call, id } = await begun();
    const one = good(
      await call('steps.add', { id, base: 0, steps: [step([name('One')]), step([name('Two')])] }),
    );
    expect(one).toMatchObject({ rev: 2, refused: [] });
    expect(one.steps.map((made) => made.n)).toEqual([1, 2]);
    expect(one.page).toBeUndefined();
    const late = good(
      await call('steps.add', { id, base: 0, steps: [step([add('t_third000', 'New', 200)])] }),
    );
    expect(late.rev).toBe(3);
    expect(late.steps.map((made) => made.n)).toEqual([1, 2, 3]);
    expect(late.page?.name).toBe('Two');
    expect(late.page?.things).toHaveLength(3);
  });

  it('does a step once, however often it is sent', async () => {
    const { call, id } = await begun();
    const steps = [step([add('t_third000', 'New', 200)])];
    const sent = await Promise.all([1, 2, 3].map(() => call('steps.add', { id, base: 0, steps })));
    for (const answer of sent) expect(good(answer).rev).toBe(1);
    expect(good(await call('page.get', { id })).page.things).toHaveLength(3);
  });

  it('loses nothing when many come at once', async () => {
    const { call, id } = await begun();
    const all = Array.from({ length: 5 }, (_, i) =>
      call('steps.add', { id, base: 0, steps: [step([add(newId('thing'), `${i}`, 200)])] }),
    );
    for (const answer of await Promise.all(all)) good(answer);
    const { page, rev } = good(await call('page.get', { id }));
    expect([rev, page.things.length]).toEqual([5, 7]);
  });

  it('refuses one alone, in plain words, and does the others', async () => {
    const { call, id } = await begun();
    const bad = {
      shape: step([{ do: 'set', at: 'things/t_first000/at/phone/w', to: 'wide' }]),
      gone: step([{ do: 'set', at: 'things/t_nowhere0/fill/text', to: 'Hi' }]),
      full: step([{ do: 'set', at: 'things/t_first000/fill/text', to: 'x'.repeat(260 * 1024) }]),
    };
    const answer = good(
      await call('steps.add', {
        id,
        base: 0,
        steps: [step([name('One')]), ...Object.values(bad), { ref: 'x' }, step([name('Two')])],
      }),
    );
    expect(answer.rev).toBe(2);
    expect(answer.page?.name).toBe('Two');
    expect(answer.refused.map((one) => [one.ref, one.why])).toEqual([
      ...Object.entries(bad).map(([why, one]) => [one.ref, why]),
      ['x', 'shape'],
    ]);
    for (const one of answer.refused) expect(one.says).toMatch(/^[A-Z].*\.$/);
  });

  it('tells what came since, and who is there', async () => {
    const { call, id } = await begun();
    good(await call('steps.add', { id, base: 0, steps: [step([name('One')])] }));
    const first = good(await call('steps.since', { id, rev: 0, screen: 's_screen01' }));
    expect(first).toMatchObject({ rev: 1, here: { screens: 1 } });
    expect(first.steps).toHaveLength(1);
    const second = good(await call('steps.since', { id, rev: 1, screen: 's_screen02' }));
    expect(second).toEqual({ ok: true, rev: 1, steps: [], here: { screens: 2 } });
  });

  it('takes back one, a turn, or all an AI did, whatever came between', async () => {
    const { call, id } = await begun();
    const by = { who: 'ai' as const, name: 'Claude' };
    const send = async (base: number, ...steps: object[]) =>
      good(await call('steps.add', { id, base, steps }));
    const size = (to: number): Op => ({ do: 'set', at: 'things/t_first000/at/phone/w', to });
    await send(0, { ...step([name('AI')]), by, of: 'g_turnturn' }, { ...step([size(200)]), by });
    await send(2, step([add('t_third000', 'Mine', 200)]));

    const undone = good(await call('steps.undo', { id, base: 3, ai: true }));
    expect(undone.rev).toBe(5);
    expect(undone.page?.name).toBe('Ada');
    expect(undone.page?.things[0]?.at?.phone.w).toBe(300);
    expect(undone.page?.things).toHaveLength(3);
    expect(undone.steps.map((made) => made.undoes)).toEqual([2, 1]);
    expect(await no(call('steps.undo', { id, base: 5, of: 'g_turnturn' }))).toBe('gone');

    const again = good(await call('steps.undo', { id, base: 5, n: 5 }));
    expect(again.page?.name).toBe('AI');
    const one = good(await call('steps.undo', { id, base: 6, n: 3 }));
    expect(one.page?.things).toHaveLength(2);
  });

  it('believes the server and not the browser about what a step takes back', async () => {
    const { call, id } = await begun();
    good(await call('steps.add', { id, base: 0, steps: [step([name('One')])] }));
    const steps = [{ ...step([name('Something else')]), undoes: 1 }];
    const answer = good(await call('steps.add', { id, base: 1, steps }));
    expect(answer.page?.name).toBe('Ada');
    const twice = [{ ...step([]), undoes: 1 }];
    expect(good(await call('steps.add', { id, base: 2, steps: twice })).refused).toMatchObject([
      { why: 'gone' },
    ]);
  });

  it('folds the oldest into the page they start from', async () => {
    const { call, id } = await begun();
    const over = 30;
    for (let sent = 0; sent < LIMITS.steps + over; ) {
      const count = Math.min(400, LIMITS.steps + over - sent);
      const steps = Array.from({ length: count }, (_, i) => step([name(`N${sent + i + 1}`)]));
      good(await call('steps.add', { id, base: sent, steps }));
      sent += count;
    }
    const all: Step[] = [];
    for (;;) {
      const before = all[0]?.n;
      const some = good(await call('steps.list', { id, ...(before ? { before } : {}) }));
      all.unshift(...some.steps);
      if (some.steps.length === 0) break;
      expect(some.oldest).toBe(over + 1);
    }
    expect(all.map((made) => made.n)).toEqual(
      Array.from({ length: LIMITS.steps }, (_, i) => over + 1 + i),
    );
    // The page now, walked back step by step, is the page before the oldest that is kept.
    const { page } = good(await call('page.get', { id }));
    const first = all.reduceRight((on, one) => apply(on, one.back).page, page);
    expect(first.name).toBe(`N${over}`);
    expect(textOf(all.reduce((on, one) => apply(on, one.ops).page, first))).toBe(textOf(page));
    const old = good(await call('steps.since', { id, rev: 3, screen: 's_screen01' }));
    expect(old.steps.map((made) => made.n)).toEqual(all.slice(-100).map((made) => made.n));
    expect(textOf(old.page)).toBe(textOf(page));
  });

  it('answers news as steps while they are few, and as the page when they are many', async () => {
    const { call, id } = await begun();
    const steps = Array.from({ length: 250 }, (_, i) => step([name(`N${i + 1}`)]));
    const sent = good(await call('steps.add', { id, base: 0, steps }));
    expect([sent.rev, sent.page?.name]).toEqual([250, 'N250']);
    const few = good(await call('steps.since', { id, rev: 60, screen: 's_screen01' }));
    expect([few.steps.length, few.page]).toEqual([190, undefined]);
    const many = good(await call('steps.since', { id, rev: 10, screen: 's_screen01' }));
    expect([many.steps[0]?.n, many.steps.length]).toEqual([151, 100]);
    expect([many.page?.name, many.rev]).toEqual(['N250', 250]);
  });

  it('says nothing is wrong with a step that was done before its answer got lost', async () => {
    const { call, id } = await begun();
    const drop: Op = { do: 'drop', in: 'things', id: 't_second00' };
    const steps = [step([add('t_third000', 'New', 200)]), step([drop])];
    good(await call('steps.add', { id, base: 0, steps }));
    const more = [...steps, step([name('Ada L')]), step([drop])];
    const again = good(await call('steps.add', { id, base: 0, steps: more }));
    expect([again.rev, again.steps.length]).toEqual([3, 3]);
    expect(again.refused.map((one) => one.ref)).toEqual([more[3]?.ref]);
  });

  it('mends a line that was cut through an emoji, and takes such a step back', async () => {
    const { call, id } = await begun();
    const long = `${'a'.repeat(68)}\u{1f33b} and more`;
    const steps = [step([name('One')], `${'a'.repeat(79)}\ud83c`), step([name('Two')], long)];
    const sent = good(await call('steps.add', { id, base: 0, steps: [...steps, step([], '\0')] }));
    expect(sent.refused).toEqual([]);
    expect(sent.steps.map((one) => one.says)).toEqual(['a'.repeat(79), long, 'Changed']);
    const undone = good(await call('steps.undo', { id, base: 3, n: 2 }));
    expect(undone.steps[0]?.says).toBe(`Took back: ${'a'.repeat(68)}`);
    expect(good(await call('page.get', { id })).page.name).toBe('One');
  });

  it('refuses alone a change that names a file nobody sent, wherever it names it', async () => {
    const { call, id } = await begun();
    const [doc, file] = [`d_${'x'.repeat(16)}`, newId('file')];
    const set = (to: string): Op => ({ do: 'set', at: 'things/t_first000/fill/more', to });
    const steps = [step([set(doc)]), step([name('Ada L')]), step([set(file), set('words')])];
    const answer = good(await call('steps.add', { id, base: 0, steps }));
    expect(answer.refused.map(({ ref, why }) => [ref, why])).toEqual([
      [steps[0]?.ref, 'gone'],
      [steps[2]?.ref, 'gone'],
    ]);
    expect([answer.rev, answer.page?.name]).toEqual([1, 'Ada L']);
  });

  it('begins with words somebody pasted half of an emoji into', async () => {
    const { call } = browserOn(studio.set);
    const page = start();
    page.name = 'Ada \ud83c';
    const answers = { kind: 'person', name: 'Ada\0', for: [], loves: ['b\udf3bees'] } as const;
    const told = { ...answers, for: [], loves: [...answers.loves], told: {}, files: [] };
    const begun = good(await call('page.start', { page, answers: told }));
    expect(begun.page.name).toBe('Ada ');
    expect(good(await call('page.get', { id: begun.id })).page.name).toBe('Ada ');
    const lost = { ...thing('t_third000', 'Hello'), fill: { more: `d_${'x'.repeat(16)}` } };
    const without = { ...start(), things: [lost] };
    expect(await no(call('page.start', { page: without }))).toBe('gone');
  });

  it('writes the rest when some of a long sending were there already', async () => {
    const { call, id } = await begun();
    const steps = Array.from({ length: 230 }, (_, i) =>
      step([add(`t_${String(i).padStart(8, '0')}`, `${i}`, 200)].slice(0, i < 100 ? 1 : 0)),
    );
    good(await call('steps.add', { id, base: 0, steps: steps.slice(0, 210) }));
    const answer = good(await call('steps.add', { id, base: 0, steps }));
    expect([answer.rev, answer.refused]).toEqual([230, []]);
    expect(answer.page?.things).toHaveLength(102);
    expect(good(await call('steps.add', { id, base: 230, steps })).rev).toBe(230);
  });
});

describe('files and long texts', () => {
  const photo = (background = '#c02020') =>
    sharp({ create: { width: 40, height: 20, channels: 3, background } })
      .png()
      .toBuffer();
  const picture = (file: string, at = newId('thing')) => ({
    ...thing(at, '', 200),
    is: 'own/picture',
    fill: { picture: file },
  });
  const put = (file: string) => step([{ do: 'add', in: 'things', one: picture(file) }]);
  const ask = (file = newId('file')) => ({
    file,
    sort: 'picture' as const,
    bytes: 100,
    type: 'image/png',
  });

  it('takes a picture that is really there, and only for its page', async () => {
    const { call, id } = await begun();
    const file = newId('file');
    const answer = good(await call('files.send', { id, ...ask(file) }));
    expect(answer.put).toEqual({
      url: `/api/studio/put/${file}`,
      headers: { 'Content-Type': 'image/png' },
    });
    // The same file again is the same file.
    expect(good(await call('files.send', { id, ...ask(file) }))).toEqual(answer);
    expect(await no(call('files.done', { id, file }))).toBe('gone');
    await studio.set.files.inbox.take?.(file, await photo());
    const { file: facts } = good(await call('files.done', { id, file }));
    expect(facts).toMatchObject({ id: file, sort: 'picture', wide: 40, tall: 20 });
    expect(good(await call('files.done', { id, file })).file).toEqual(facts);

    const steps = [put(file), put(newId('file'))];
    expect(good(await call('steps.add', { id, base: 0, steps })).refused).toHaveLength(1);
    expect(good(await call('page.get', { id })).files).toEqual({ [file]: facts });

    const other = browserOn(studio.set);
    expect(await no(other.call('files.done', { id, file }))).toBe('not-yours');
    expect(await no(other.call('files.done', { id: null, file }))).toBe('gone');
    const { id: theirs } = good(await other.call('page.start', { page: start() }));
    expect(await no(other.call('files.done', { id: theirs, file }))).toBe('gone');
    expect(await no(other.call('files.send', { id: theirs, ...ask(file) }))).toBe('gone');
    const taken = await other.call('steps.add', { id: theirs, base: 0, steps: [put(file)] });
    expect(good(taken).refused).toHaveLength(1);
  });

  it('lets a photo stand on the page before it has travelled', async () => {
    const { call, id } = await begun();
    const file = newId('file');
    good(await call('files.send', { id, ...ask(file) }));
    const added = good(await call('steps.add', { id, base: 0, steps: [put(file)] }));
    expect([added.refused, added.files ?? {}]).toEqual([[], {}]);
    expect(good(await call('page.get', { id })).files).toEqual({});
    await studio.set.files.inbox.take?.(file, await photo());
    const { file: facts } = good(await call('files.done', { id, file }));
    expect(good(await call('page.get', { id })).files).toEqual({ [file]: facts });
  });

  it.skipIf(isOnDatabase)('publishes no page with a photo still on its way', async () => {
    const { call, id } = await begun();
    const file = newId('file');
    good(await call('files.send', { id, ...ask(file) }));
    good(await call('steps.add', { id, base: 0, steps: [put(file)] }));
    expect(await no(call('page.publish', { id, name: 'ada' }))).toBe('busy');
    await studio.set.files.inbox.take?.(file, await photo());
    const { file: facts } = good(await call('files.done', { id, file }));
    good(await call('page.publish', { id, name: 'ada' }));
    const { files } = good(await browserOn(studio.set).call('page.read', { name: 'ada' }));
    expect(files).toEqual({ [file]: facts });
  });

  it('takes photos before there is a page, and the page takes them with it', async () => {
    const browser = browserOn(studio.set);
    const [kept, left] = [newId('file'), newId('file')];
    for (const file of [kept, left]) {
      good(await browser.call('files.send', { id: null, ...ask(file) }));
      await studio.set.files.inbox.take?.(file, await photo());
      good(await browser.call('files.done', { id: null, file }));
    }
    const page = start();
    page.things.push(clean({ ...page, things: [picture(kept)] }).things[0] as never);
    expect(await no(browserOn(studio.set).call('page.start', { page }))).toBe('gone');
    const { id } = good(await browser.call('page.start', { page }));
    expect(Object.keys(good(await browser.call('page.get', { id })).files)).toEqual([kept]);
    const { refused } = good(await browser.call('steps.add', { id, base: 0, steps: [put(left)] }));
    expect(refused).toEqual([]);
    expect(Object.keys(good(await browser.call('page.get', { id })).files).sort()).toEqual(
      [kept, left].sort(),
    );
    // Everything is still there after the server has started again.
    const again = browserOn(studio.open(), Object.fromEntries(browser.jar));
    expect(Object.keys(good(await again.call('page.get', { id })).files)).toHaveLength(2);
  });

  it('takes no file over 20 MB, no more than 100 MB together, and 40 without a page', async () => {
    const { call, id } = await begun();
    const mb = 1024 * 1024;
    const send = (bytes: number, page: string | null = id) =>
      call('files.send', { ...ask(), id: page, bytes });
    expect(await no(send(20 * mb + 1))).toBe('full');
    for (let n = 0; n < 5; n++) good(await send(20 * mb));
    expect(await no(send(1))).toBe('full');
    const waits = browserOn(studio.set);
    for (let n = 0; n < 40; n++) good(await waits.call('files.send', { id: null, ...ask() }));
    expect(await no(waits.call('files.send', { id: null, ...ask() }))).toBe('full');
  });

  it('answers the same when it is asked twice at once, and keeps one look of it', async () => {
    const { call, id } = await begun();
    const file = newId('file');
    good(await call('files.send', { id, ...ask(file) }));
    await studio.set.files.inbox.take?.(file, await photo());
    const answers = await Promise.all([1, 2, 3].map(() => call('files.done', { id, file })));
    const [first] = answers.map((one) => good(one).file);
    expect(answers.map((one) => good(one).file)).toEqual([first, first, first]);
    const left = await studio.set.files.objects.list(`studio/${file}/`);
    expect([...left.keys()]).toEqual([`studio/${file}/${first?.url.split('/').at(-1)}`]);
  });

  it('finishes a file somebody else took from the inbox in the meantime', async () => {
    const { call, id } = await begun();
    const file = newId('file');
    good(await call('files.send', { id, ...ask(file) }));
    await studio.set.files.inbox.take?.(file, await photo());
    const { inbox } = studio.set.files;
    const taken = inbox.taken;
    let facts: unknown;
    vi.spyOn(inbox, 'taken').mockImplementationOnce(async () => {
      inbox.taken = taken;
      facts = good(await call('files.done', { id, file })).file;
      return null;
    });
    expect(good(await call('files.done', { id, file })).file).toEqual(facts);
  });

  it('hands a photo over to the page that begins while it is looked at', async () => {
    const browser = browserOn(studio.set);
    const file = newId('file');
    good(await browser.call('files.send', { id: null, ...ask(file) }));
    await studio.set.files.inbox.take?.(file, await photo());
    const { files } = studio.set.store;
    const here = files.here;
    let id = '';
    vi.spyOn(files, 'here').mockImplementationOnce(async (...args) => {
      const page = start();
      page.things.push(clean({ ...page, things: [picture(file)] }).things[0] as never);
      id = good(await browser.call('page.start', { page })).id;
      good(await browser.call('files.done', { id, file }));
      return here(...args);
    });
    // The page has finished it already, so whoever asked first gets that.
    const { file: facts } = good(await browser.call('files.done', { id: null, file }));
    expect(good(await browser.call('page.get', { id })).files).toEqual({ [file]: facts });
    const left = await studio.set.files.objects.list(`studio/${file}/`);
    expect([...left.keys()]).toEqual([`studio/${file}/${facts.url.split('/').at(-1)}`]);

    const later = newId('file');
    good(await browser.call('files.send', { id: null, ...ask(later) }));
    await studio.set.files.inbox.take?.(later, await photo());
    good(await browser.call('steps.add', { id, base: 0, steps: [put(later)] }));
    expect(await no(browser.call('files.done', { id: null, file: later }))).toBe('busy');
    good(await browser.call('files.done', { id, file: later }));
  });

  it('leaves nothing of a file whose page went while it was looked at', async () => {
    const { call, id } = await begun();
    const file = newId('file');
    good(await call('files.send', { id, ...ask(file) }));
    await studio.set.files.inbox.take?.(file, await photo());
    vi.spyOn(studio.set.store.files, 'here').mockRejectedValue(new Refusal('gone', 'It went.'));
    expect(await no(call('files.done', { id, file }))).toBe('gone');
    expect(await studio.set.files.objects.list(`studio/${file}/`)).toEqual(new Map());
  });

  it.skipIf(isOnDatabase)(
    'keeps a long text for its owner until a published page names it',
    async () => {
      const { call, id } = await begun();
      const body = { b: [1, { z: 'long', a: 'text' }], a: null };
      const { doc } = good(await call('docs.add', { id, body }));
      expect(good(await call('docs.get', { doc })).body).toEqual(body);
      const set: Op = { do: 'set', at: 'things/t_first000/fill/more', to: doc };
      expect(good(await call('steps.add', { id, base: 0, steps: [step([set])] })).refused).toEqual(
        [],
      );
      const visitor = browserOn(studio.set);
      expect(await no(visitor.call('docs.get', { doc }))).toBe('gone');
      expect(await no(call('docs.add', { id, body: 'x'.repeat(LIMITS.docBytes) }))).toBe('full');
    },
  );
});

describe.skipIf(isOnDatabase)('publishing', () => {
  const change = (says: string): Op => ({
    do: 'set',
    at: 'things/t_first000/fill/text',
    to: says,
  });

  it('puts a version at an address, and an older one can come back', async () => {
    const { call, id } = await begun();
    const visitor = browserOn(studio.set);
    expect(await no(visitor.call('page.read', { name: 'ada' }))).toBe('gone');
    const first = good(await call('page.publish', { id, name: 'Ada!' }));
    expect(first).toMatchObject({ name: 'ada', address: 'http://localhost:3000/ada', v: 1 });
    good(await call('steps.add', { id, base: 0, steps: [step([change('Later')])] }));

    const seen = good(await visitor.call('page.read', { name: 'ada' }));
    expect(JSON.stringify(seen.page)).toContain('Hello');
    expect(good(await call('page.publish', { id, says: 'Second' }))).toMatchObject({ v: 2 });
    expect(JSON.stringify(good(await visitor.call('page.read', { name: 'ada' })))).toContain(
      'Later',
    );
    const { versions } = good(await call('page.versions', { id }));
    expect(versions.map((one) => [one.v, one.says, one.live])).toEqual([
      [2, 'Second', true],
      [1, 'Published', false],
    ]);

    const back = good(await call('page.back', { id, base: 1, v: 1 }));
    expect(textOf(back.page)).toBe(textOf(start()));
    const undone = good(
      await call('steps.undo', { id, base: back.rev, of: back.steps.at(-1)?.of ?? '' }),
    );
    expect(JSON.stringify(undone.page)).toContain('Later');
    expect(await no(call('page.back', { id, base: undone.rev, v: 9 }))).toBe('gone');
  });

  it('leaves out what is still empty', async () => {
    const page = start();
    page.things.push(clean({ ...page, things: [thing('t_empty000', '')] }).things[0] as never);
    const { call, id } = await begun(page);
    good(await call('page.publish', { id, name: 'ada' }));
    const { page: seen } = good(await call('page.read', { name: 'ada' }));
    expect(seen.things.map((one) => one.id)).not.toContain('t_empty000');
    expect(good(await call('page.get', { id })).page.things).toHaveLength(3);
  });

  it('asks for an account, and gives an address to one', async () => {
    const { call, id } = await begun();
    good(await call('page.publish', { id, name: 'ada' }));
    const other = browserOn(studio.set);
    const mine = good(await other.call('page.start', { page: start() }));
    expect(good(await other.call('name.free', { name: 'Ada' }))).toEqual({
      ok: true,
      name: 'ada',
      free: false,
      others: ['ada_page', 'ada_here', 'ada_1'],
    });
    expect(good(await call('name.free', { name: 'Ada' })).free).toBe(true);
    for (const name of ['studio', 'admin', 'a', '']) {
      expect(good(await call('name.free', { name })).free, name).toBe(false);
    }
    expect(await no(other.call('page.publish', { id: mine.id, name: 'ada' }))).toBe('full');
    const secret = other.jar.get(DRAFT_COOKIE) as string;
    const out = browserOn(studio.set, { [DRAFT_COOKIE]: secret, hz_account: 'none' });
    expect(await no(out.call('page.publish', { id: mine.id, name: 'bea' }))).toBe('sign-in');
    good(await out.call('page.get', { id: mine.id }));
  });
});

describe.skipIf(isOnDatabase)('links', () => {
  it('shows a private one without what it hides, and never says there is more', async () => {
    const { call, id } = await begun();
    const { link } = good(await call('links.make', { id, name: 'Family', hide: ['t_second00'] }));
    const code = link.code ?? '';
    expect(link).toMatchObject({
      sort: 'private',
      address: `http://localhost:3000/link/${code}`,
      fresh: [],
    });
    const visitor = browserOn(studio.set);
    expect(await no(visitor.call('links.read', { code }))).toBe('gone');
    good(await call('page.publish', { id, name: 'ada' }));
    const seen = await visitor.call('links.read', { code });
    expect(good(seen).page.things.map((one) => one.id)).toEqual(['t_first000']);
    expect(JSON.stringify(seen)).not.toMatch(/Only for some|t_second00|hide|Family/);
    expect(good(await visitor.call('page.read', { name: 'ada' })).page.things).toHaveLength(2);
  });

  it('keeps what is new off a private link until its owner says yes', async () => {
    const { call, id } = await begun();
    const made = good(await call('links.make', { id, name: 'Work' })).link;
    good(await call('page.publish', { id, name: 'ada' }));
    const news = add('t_third000', 'Very private', 200);
    good(await call('steps.add', { id, base: 0, steps: [step([news])] }));
    good(await call('page.publish', { id }));
    const code = made.code ?? '';
    const read = async () => JSON.stringify(good(await call('links.read', { code })));
    expect(await read()).not.toContain('Very private');
    expect(JSON.stringify(good(await call('page.read', { name: 'ada' })))).toContain(
      'Very private',
    );
    const { links } = good(await call('links.list', { id }));
    expect(links.map((one) => [one.name, one.fresh])).toEqual([
      ['My page', []],
      ['Work', ['t_third000']],
    ]);
    const set = good(await call('links.set', { id, link: made.id, hide: [] })).link;
    expect(set.fresh).toEqual([]);
    expect(await read()).toContain('Very private');
  });

  it('closes, ends, gets a new address or goes, and each is dead at once', async () => {
    const { call, id } = await begun();
    good(await call('page.publish', { id, name: 'ada' }));
    const { link } = good(await call('links.make', { id, name: 'Work' }));
    const isDead = async (code = '') => (await call('links.read', { code })).ok === false;
    const to = { id, link: link.id };
    good(await call('links.off', to));
    expect(await isDead(link.code)).toBe(true);
    good(await call('links.set', { ...to, off: false }));
    expect(await isDead(link.code)).toBe(false);
    good(await call('links.set', { ...to, ends: '2020-01-01T00:00:00Z' }));
    expect(await isDead(link.code)).toBe(true);
    const next = good(await call('links.set', { ...to, ends: null, renew: true })).link;
    expect([await isDead(link.code), await isDead(next.code)]).toEqual([true, false]);
    good(await call('links.off', { ...to, away: true }));
    expect(await isDead(next.code)).toBe(true);
    expect(await no(call('links.set', { ...to, name: 'Gone' }))).toBe('gone');

    const main = good(await call('links.list', { id })).links[0];
    expect(main).toMatchObject({ sort: 'main', address: 'http://localhost:3000/ada' });
    const mine = { id, link: main?.id ?? '' };
    expect(await no(call('links.off', { ...mine, away: true }))).toBe('locked');
    expect(await no(call('links.set', { ...mine, renew: true }))).toBe('locked');
    good(await call('links.off', mine));
    expect(await no(call('page.read', { name: 'ada' }))).toBe('gone');
  });

  it('opens a room by its word, and only one the link shows', async () => {
    const page = start();
    page.rooms = [{ id: 'r_moremore', word: 'more', name: 'More' }];
    page.bands.push({ id: 'b_twotwotw', room: 'r_moremore', way: 'one' });
    page.things.push({ ...thing('t_inroom00', 'Inside'), band: 'b_twotwotw' });
    const { call, id } = await begun(page);
    good(await call('page.publish', { id, name: 'ada' }));
    const { link } = good(await call('links.make', { id, name: 'Work', rooms: [] }));
    expect(good(await call('page.read', { name: 'ada', word: 'more' })).room).toBe('r_moremore');
    expect(await no(call('page.read', { name: 'ada', word: 'less' }))).toBe('gone');
    const code = link.code ?? '';
    expect(await no(call('links.read', { code, word: 'more' }))).toBe('gone');
    expect(JSON.stringify(good(await call('links.read', { code })))).not.toMatch(/Inside|More/);
  });
});

it('has every call the builder is made of', () => {
  expect(Object.keys(calls).sort()).toMatchInlineSnapshot(`
    [
      "ai.end",
      "ai.invite",
      "ai.let",
      "ai.paste",
      "docs.add",
      "docs.get",
      "files.done",
      "files.send",
      "gift.keep",
      "gift.make",
      "gift.open",
      "links.list",
      "links.make",
      "links.off",
      "links.read",
      "links.set",
      "market.list",
      "market.offer",
      "market.one",
      "market.take",
      "market.yes",
      "meet.away",
      "meet.code",
      "meet.leave",
      "meet.list",
      "meet.yes",
      "name.free",
      "page.back",
      "page.get",
      "page.hand",
      "page.hide",
      "page.mine",
      "page.publish",
      "page.read",
      "page.start",
      "page.take",
      "page.versions",
      "print.make",
      "read.link",
      "steps.add",
      "steps.list",
      "steps.since",
      "steps.undo",
      "stills.want",
      "talk.answer",
      "talk.block",
      "talk.pile",
      "talk.send",
      "talk.throw",
      "wall.feature",
      "wall.get",
      "way.list",
      "way.run",
    ]
  `);
  for (const [what, call] of Object.entries(calls)) {
    if (!call.may.includes('owner')) continue;
    // The door asks the store about `id`, so an owner's call has to name its page there.
    const without = call.in.safeParse({});
    expect(JSON.stringify(without.error?.issues), what).toContain('"id"');
  }
});
