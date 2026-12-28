import { apply, clean, emptyPage, type Op, type Page, textOf } from '@hrizzup/page';
import { type Random, random, randomOp } from '@hrizzup/page/testing';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { type Draft, type News, openDraft } from './draft.ts';
import { type DraftBox, memoryBox } from './draft-box.ts';
import { browserOn, good, type StudioTested, studioForTests } from './testing.ts';

let studio: StudioTested;
beforeAll(async () => {
  studio = await studioForTests();
});
afterAll(() => studio.away());

type Browser = ReturnType<typeof browserOn>;

/** A draft whose clock stands still, so a test says when something is sent. */
function open(browser: Browser, id: string, box: DraftBox = memoryBox()) {
  const draft = openDraft(id, {
    call: browser.call,
    box,
    later: () => () => undefined,
    isHidden: () => false,
    onBack: () => () => undefined,
  });
  const says: string[] = [];
  draft.on((news: News) => {
    if (news.what === 'says') says.push(news.says);
  });
  return Object.assign(draft, { says });
}

async function started(page: Page) {
  const browser = browserOn(studio.set);
  const { id } = good(await browser.call('page.start', { page }));
  return { browser, id };
}
const other = (browser: Browser) => browserOn(studio.set, Object.fromEntries(browser.jar));

const band = (id: string): Op => ({ do: 'add', in: 'bands', one: { id, room: '', way: 'free' } });
const words = (id: string, text: string, y = 40): Op => ({
  do: 'add',
  in: 'things',
  one: {
    id,
    band: 'b_oneoneone',
    is: 'own/words',
    ver: 1,
    fill: { text: text },
    look: {},
    at: { phone: { x: 24, y, w: 300, h: 60, r: 0 } },
  },
});
const page = () =>
  clean(
    apply(emptyPage('person', 'Ada'), [band('b_oneoneone'), words('t_first000', 'Hello')]).page,
  );
const thingOn = (draft: Draft, id: string) => draft.page?.things.find((one) => one.id === id);
const wordsOn = (draft: Draft, id: string) =>
  (thingOn(draft, id)?.fill as { text?: string } | undefined)?.text;
const leftOf = (draft: Draft, id: string) => thingOn(draft, id)?.at?.phone.x;

/** What a hand really does: words put on, moved, changed and taken off. */
function usualOp(r: Random, { things }: Page): Op {
  const thing = things.length > 0 ? r.one(things).id : undefined;
  if (thing === undefined || r.chance(0.4)) {
    return words(r.id('t_', 8), r.id('', 5), r.whole(0, 400));
  }
  return r.one<Op>([
    { do: 'set', at: `things/${thing}/fill/text`, to: r.id('', 5) },
    { do: 'set', at: `things/${thing}/at/phone/x`, to: r.whole(0, 60) },
    { do: 'move', in: 'things', id: thing, after: r.chance(0.5) ? null : r.one(things).id },
    { do: 'drop', in: 'things', id: thing },
  ]);
}

async function level(...drafts: Draft[]) {
  for (let i = 0; i < 2; i++) for (const draft of drafts) await draft.sync();
}

describe('one page in two browsers', () => {
  it('ends the same to the letter, though one of them lost its connection', async () => {
    const { browser, id } = await started(page());
    const second = other(browser);
    const one = open(browser, id);
    const two = open(second, id);
    await Promise.all([one.ready, two.ready]);

    second.line.isUp = false;
    one.do([{ do: 'set', at: 'things/t_first000/fill/text', to: 'From one' }], 'Words changed');
    one.do([words('t_byone000', 'Mine', 120)], 'Words added');
    two.do([{ do: 'set', at: 'things/t_first000/at/phone/x', to: 60 }], 'Moved');
    two.do([words('t_bytwo000', 'Also mine', 200)], 'Words added');
    await Promise.all([one.sync(), two.sync()]);
    expect(two.live.saved).toBe('offline');
    expect(two.says).toEqual(['No connection.']);
    expect(textOf(one.page)).not.toBe(textOf(two.page));

    two.do([{ do: 'set', at: 'name', to: 'Ada L' }], 'Name changed');
    second.line.isUp = true;
    await level(two, one);
    expect(textOf(two.page)).toBe(textOf(one.page));
    expect(textOf(good(await browser.call('page.get', { id })).page)).toBe(textOf(one.page));
    expect(wordsOn(two, 't_first000')).toBe('From one');
    expect(leftOf(two, 't_first000')).toBe(60);
    expect(two.page?.things).toHaveLength(3);
    expect(two.page?.name).toBe('Ada L');
    expect([one.live.saved, two.live.saved]).toEqual(['yes', 'yes']);
    expect(one.steps.map((step) => step.ref)).toEqual(two.steps.map((step) => step.ref));
  });

  it('ends the same after any changes, connections and answers lost at any moment', async () => {
    for (let seed = 1; seed <= 25; seed++) {
      const r = random(seed);
      const { browser, id } = await started(page());
      const second = other(browser);
      const drafts = [open(browser, id), open(second, id)] as const;
      await Promise.all(drafts.map((draft) => draft.ready));
      const lines = [browser.line, second.line];
      for (let i = 0; i < 60; i++) {
        const at = r.whole(0, 1);
        const draft = drafts[at] as Draft;
        const line = lines[at] as { isUp: boolean };
        const what = r.next();
        if (what < 0.35) draft.do([usualOp(r, draft.page as Page)], 'Changed');
        else if (what < 0.6) draft.do([randomOp(r, draft.page as Page)], 'Changed');
        else if (what < 0.7) draft.undo();
        else if (what < 0.75) draft.redo();
        else if (what < 0.85) line.isUp = !line.isUp;
        else {
          const going = draft.sync();
          // Cut off while the answer is on its way: the steps are there, and this browser doesn't know.
          if (r.chance(0.3)) line.isUp = false;
          // Or both ask and change at the same time.
          if (r.chance(0.7)) await going;
        }
      }
      for (const line of lines) line.isUp = true;
      await level(...drafts);
      const kept = good(await browser.call('page.get', { id }));
      const text = textOf(kept.page);
      expect(textOf(drafts[0].page), `one, seed ${seed}`).toBe(text);
      expect(textOf(drafts[1].page), `two, seed ${seed}`).toBe(text);
      const { steps, oldest } = good(await browser.call('steps.list', { id }));
      expect(oldest).toBe(1);
      const first = steps.reduceRight((on, step) => apply(on, step.back).page, kept.page);
      expect(textOf(first)).toBe(textOf(page()));
      expect(textOf(steps.reduce((on, step) => apply(on, step.ops).page, first))).toBe(text);
      expect(new Set(steps.map((step) => step.ref)).size).toBe(steps.length);
    }
  });

  it('keeps unsent steps on the phone until the server has them', async () => {
    const { browser, id } = await started(page());
    const box = memoryBox();
    const one = open(browser, id, box);
    await one.ready;
    browser.line.isUp = false;
    one.do([{ do: 'set', at: 'things/t_first000/fill/text', to: 'On the train' }], 'Words');
    await one.sync();
    one.close();

    const again = open(browser, id, box);
    await again.ready;
    expect(wordsOn(again, 't_first000')).toBe('On the train');
    browser.line.isUp = true;
    await again.sync();
    expect(again.live.saved).toBe('yes');
    expect(await box.unsent(id)).toEqual([]);
    expect(good(await browser.call('page.get', { id })).rev).toBe(1);
  });

  it('opens with what this phone heard last when the screen itself is an old copy', async () => {
    const { browser, id } = await started(page());
    const box = memoryBox();
    const old = good(await browser.call('page.get', { id }));
    const draft = open(browser, id, box);
    await draft.ready;
    draft.do([{ do: 'set', at: 'things/t_first000/fill/text', to: 'Newer' }], 'Wrote');
    await draft.sync();
    draft.close();
    browser.line.isUp = false;
    const again = openDraft(id, {
      call: browser.call,
      box,
      later: () => () => undefined,
      isHidden: () => false,
      onBack: () => () => undefined,
      start: { rev: old.rev, page: old.page, steps: old.steps, files: old.files },
    });
    await again.ready;
    expect(wordsOn(again, 't_first000')).toBe('Newer');
    again.close();
  });

  it('says what could not be kept', async () => {
    const { browser, id } = await started(page());
    const one = open(browser, id);
    const two = open(other(browser), id);
    await Promise.all([one.ready, two.ready]);
    one.do([{ do: 'drop', in: 'things', id: 't_first000' }], 'Words taken off');
    await one.sync();
    two.do([{ do: 'set', at: 'things/t_first000/fill/text', to: 'Too late' }], 'Words changed');
    await level(two, one);
    expect(two.says).toHaveLength(1);
    expect(textOf(two.page)).toBe(textOf(one.page));
    expect(two.live.saved).toBe('yes');
  });

  it('leaves a held thing alone until it is let go', async () => {
    const { browser, id } = await started(page());
    const one = open(browser, id);
    const two = open(other(browser), id);
    await Promise.all([one.ready, two.ready]);
    two.hold('t_first000');
    one.do([{ do: 'set', at: 'things/t_first000/fill/text', to: 'New words' }], 'Words');
    one.do([{ do: 'set', at: 'name', to: 'Ada L' }], 'Name');
    await level(one, two);
    expect(wordsOn(two, 't_first000')).toBe('Hello');
    expect(two.page?.name).toBe('Ada L');
    two.do([{ do: 'set', at: 'things/t_first000/at/phone/x', to: 90 }], 'Moved');
    expect(leftOf(two, 't_first000')).toBe(90);
    two.release();
    expect(wordsOn(two, 't_first000')).toBe('New words');
    await level(two, one);
    expect(textOf(two.page)).toBe(textOf(one.page));
    expect(leftOf(one, 't_first000')).toBe(90);
  });
});

describe('back and forth', () => {
  it('never takes back the wrong change after another machine made very many', async () => {
    const { browser, id } = await started(page());
    const laptop = open(browser, id);
    await laptop.ready;
    laptop.do([{ do: 'set', at: 'name', to: 'Yesterday' }], 'Name');
    await laptop.sync();
    const phone = open(other(browser), id);
    await phone.ready;
    const many = (from: number) => {
      for (let i = from; i < from + 210; i++) {
        phone.do([{ do: 'set', at: 'name', to: `Phone ${i}` }], 'Name');
      }
    };
    many(0);
    await phone.sync();
    // It hears of them as a whole page.
    await laptop.sync();
    laptop.undo();
    expect(laptop.page?.name).toBe('Phone 208');
    // The same when it hears of them in the answer to its own change.
    await level(laptop, phone);
    many(300);
    await phone.sync();
    laptop.do([{ do: 'set', at: 'name', to: 'Laptop' }], 'Name');
    await laptop.sync();
    expect(laptop.page?.name).toBe('Laptop');
    laptop.undo();
    expect(laptop.page?.name).toBe('Phone 509');
    await level(laptop, phone);
    expect(textOf(phone.page)).toBe(textOf(laptop.page));
  });

  it('waits for its page when only what was not sent is on this phone', async () => {
    const { browser, id } = await started(page());
    const box = memoryBox();
    const ref = `s_${'x'.repeat(16)}`;
    await box.add(id, {
      ref,
      says: 'Name',
      ops: [{ do: 'set', at: 'name', to: 'Ada L' }],
      order: 1,
    });
    const call = (async () => ({ ok: false, why: 'busy', says: 'Many changes at once.' })) as never;
    let timers = 0;
    let back = () => {};
    const later = () => {
      timers++;
      return () => undefined;
    };
    const onBack = (fn: () => void) => {
      back = fn;
      return () => undefined;
    };
    const draft = openDraft(id, { call, box, later, onBack, isHidden: () => false });
    await expect(draft.ready).rejects.toThrow('Many changes at once.');
    back();
    // Only the question for news, never a sending with nothing under it.
    expect(timers).toBe(1);
    draft.close();
    const next = open(browser, id, box);
    await next.ready;
    await next.sync();
    expect(good(await browser.call('page.get', { id })).page.name).toBe('Ada L');
  });

  it('goes on after the server was busy for a moment', async () => {
    const { browser, id } = await started(page());
    const box = memoryBox();
    const before = open(browser, id, box);
    await before.ready;
    before.close();
    const call = browser.call;
    let isBusy = true;
    const busy = (async (name, input) =>
      isBusy
        ? { ok: false, why: 'busy', says: 'Many changes at once.' }
        : call(name, input)) as typeof call;
    const draft = open({ ...browser, call: busy }, id, box);
    await draft.ready;
    await vi.waitFor(() => expect(draft.says).toHaveLength(1));
    expect(draft.do([{ do: 'set', at: 'name', to: 'Still here' }], 'Name')).not.toBeNull();
    isBusy = false;
    await draft.sync();
    expect(good(await call('page.get', { id })).page.name).toBe('Still here');
  });

  it('takes back the last gesture and puts it on again, sent or not', async () => {
    const { browser, id } = await started(page());
    const one = open(browser, id);
    await one.ready;
    expect([one.canUndo, one.canRedo]).toEqual([false, false]);
    const before = textOf(one.page);
    one.do([{ do: 'set', at: 'name', to: 'Ada L' }], 'Name', { of: 'g_gesture0' });
    one.do([words('t_second00', 'Two', 120)], 'Words', { of: 'g_gesture0' });
    const changed = textOf(one.page);
    one.undo();
    expect(textOf(one.page)).toBe(before);
    expect([one.canUndo, one.canRedo]).toEqual([false, true]);
    await one.sync();
    expect(one.says).toEqual([]);
    expect(textOf(one.page)).toBe(before);
    one.redo();
    expect(textOf(one.page)).toBe(changed);
    await one.sync();
    expect(textOf(one.page)).toBe(changed);
    expect([one.canUndo, one.canRedo]).toEqual([true, false]);
    one.undo();
    await one.sync();
    expect(textOf(good(await browser.call('page.get', { id })).page)).toBe(before);
  });
});

it('opens nothing that is somebody else’s', async () => {
  const { id } = await started(page());
  const draft = open(browserOn(studio.set), id);
  await expect(draft.ready).rejects.toThrow('This page belongs to somebody else.');
  expect(draft.page).toBeNull();
  expect(draft.do([{ do: 'set', at: 'name', to: 'Mine' }], 'Name')).toBeNull();
});
