import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { type Door, type DoorStart, type DoorTo, openDoor, PATIENCE, SOON } from './door.ts';
import { FRESH } from './touch.ts';

/** The sealed frame's side, played by the test: it says hello, gets its port, and then says whatever it likes. */
const start: DoorStart = {
  mode: 'show',
  view: 'front',
  who: { name: 'Mo' },
  fill: { words: { title: 'Hello' } },
  look: {},
  files: {},
  page: { light: 'day', ground: '#fff', ink: '#111', colours: [] },
  docs: {},
  home: 'https://hrizzup.test/embed/small/board/1/',
};
const settle = () => new Promise((done) => setTimeout(done, 15));

let doors: Door[] = [];
/** What the browser says: a touch anywhere on the page or in it, within the last seconds. */
let activation = { isActive: false };
let page = { activeElement: null as unknown, hidden: false };
let width = 390.4;
/** How far the clock has been put on: two touches never come at once. */
let ahead = 0;
const real = performance.now.bind(performance);

/** Somebody touches the page itself, outside every frame. */
function touchPage() {
  activation = { isActive: true };
  page.activeElement = { tagName: 'BODY' };
  window.dispatchEvent(Object.assign(new Event('pointerdown'), { pointerType: 'mouse' }));
}

function sealed(to: DoorTo, over: Partial<DoorStart> = {}, soon?: number) {
  const inside = { posted: null as null | { message: Record<string, unknown>; port: MessagePort } };
  const heard: Record<string, unknown>[] = [];
  const contentWindow = {
    postMessage(message: Record<string, unknown>, _to: string, [port]: MessagePort[]) {
      if (!port) return;
      inside.posted = { message, port };
      port.onmessage = (event) => heard.push(event.data as Record<string, unknown>);
    },
  };
  const loads = new Set<() => void>();
  const frame = {
    contentWindow,
    tagName: 'IFRAME',
    getBoundingClientRect: () => ({ width, height: 600 }),
    addEventListener: (_: string, fn: () => void) => loads.add(fn),
    removeEventListener: (_: string, fn: () => void) => loads.delete(fn),
  } as unknown as HTMLIFrameElement;
  const door = openDoor(frame, { ...start, ...over }, to, soon);
  doors.push(door);
  const speak = (data: unknown, source: unknown = contentWindow) =>
    window.dispatchEvent(Object.assign(new Event('message'), { data, source }));
  return {
    door,
    frame,
    heard,
    speak,
    /** Somebody touches this element: the focus leaves the page for its frame. */
    touch() {
      ahead += 1000;
      activation = { isActive: true };
      page.activeElement = frame;
      window.dispatchEvent(new Event('blur'));
    },
    /** A pointer comes over it: a mouse says so, and for a finger there is only the mouse event browsers make up after a tap. */
    over(mouse: boolean) {
      for (const sign of mouse ? ['pointerover', 'mouseover'] : ['mouseover']) {
        const event = new Event(sign);
        Object.defineProperty(event, 'target', { value: frame });
        window.dispatchEvent(event);
      }
    },
    load: () => {
      for (const fn of loads) fn();
    },
    hello: (source?: unknown) => speak({ hz: 1, do: 'hello' }, source),
    get start() {
      return inside.posted?.message;
    },
    say: (message: unknown) => inside.posted?.port.postMessage(message),
  };
}

beforeEach(() => {
  activation = { isActive: false };
  page = { activeElement: null, hidden: false };
  width = 390.4;
  ahead = 0;
  vi.spyOn(performance, 'now').mockImplementation(() => real() + ahead);
  vi.stubGlobal('window', new EventTarget());
  vi.stubGlobal('document', {
    get activeElement() {
      return page.activeElement;
    },
    get hidden() {
      return page.hidden;
    },
  });
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
  vi.stubGlobal('navigator', {
    get userActivation() {
      return activation;
    },
  });
});
afterEach(() => {
  for (const door of doors) door.end();
  doors = [];
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('the door', () => {
  it('answers a hello from its own frame only, once, with everything the element needs', () => {
    const onFail = vi.fn();
    const one = sealed({ onAsk() {}, onFail });
    one.hello({});
    expect(one.start).toBeUndefined();
    one.hello();
    const first = one.start;
    expect(first).toMatchObject({
      hz: 1,
      do: 'start',
      mode: 'show',
      at: '',
      fill: start.fill,
      me: { owner: false },
      room: { wide: 390, tall: 600, touch: false, calm: false },
      can: ['ask', 'doc', 'take'],
    });
    expect(first).not.toHaveProperty('home');
    expect(onFail).not.toHaveBeenCalled();
    // whoever says it again isn't the one that was told
    one.hello();
    expect(one.start).toBe(first);
    expect(onFail.mock.calls).toEqual([['left']]);
  });

  it('answers nobody once the frame has loaded something else', () => {
    const onFail = vi.fn();
    const one = sealed({ onFail });
    one.load();
    expect(onFail).not.toHaveBeenCalled();
    one.load();
    one.hello();
    expect(one.start).toBeUndefined();
    expect(onFail.mock.calls).toEqual([['left']]);
  });

  it('hands over what changed before the frame was there', () => {
    const one = sealed({});
    expect(one.door.begun).toBe(false);
    one.door.now({ ...start, who: { name: 'Mo', handle: 'mo' }, fill: { words: 'Later' } });
    one.door.at('track/2');
    one.hello();
    expect(one.door.begun).toBe(true);
    expect(one.start).toMatchObject({
      fill: { words: 'Later' },
      who: { handle: 'mo' },
      at: 'track/2',
    });
  });

  it('passes over whatever isn’t in the list, and limits what is', async () => {
    const onSize = vi.fn();
    const onAsk = vi.fn();
    const onReady = vi.fn();
    const onKeep = vi.fn();
    const one = sealed({ onSize, onAsk, onReady, onKeep });
    one.hello();
    for (const junk of [null, 7, 'ready', [], { do: 'nope' }, { do: 'size', tall: 'wide' }])
      one.say(junk);
    one.say({ do: 'ask', about: { words: 'x'.repeat(501) } });
    one.say({ do: 'keep', what: 'x'.repeat(5000) });
    one.say({ do: 'keep', what: { page: 4 } });
    one.say({ do: 'size', tall: 100_000 });
    one.say({ do: 'ready' });
    one.say({ do: 'ready' });
    await settle();
    expect(onSize.mock.calls).toEqual([[6000]]);
    expect(onAsk).not.toHaveBeenCalled();
    expect(onKeep.mock.calls).toEqual([[{ page: 4 }]]);
    expect(onReady).toHaveBeenCalledTimes(1);
  });

  it('drops what nobody can write down, and doesn’t leave it waiting', async () => {
    const onKeep = vi.fn();
    const onSaveDoc = vi.fn();
    const one = sealed({ onKeep, onSaveDoc }, { mode: 'edit' });
    one.hello();
    const loop: { self?: unknown } = {};
    loop.self = loop;
    one.say({ do: 'keep', what: loop });
    one.say({ do: 'keep', what: { big: 10n } });
    one.say({ do: 'save-doc', ref: 'd', body: loop });
    one.say({ do: 'keep', what: 'still here' });
    await settle();
    expect(onKeep.mock.calls).toEqual([['still here']]);
    expect(onSaveDoc).not.toHaveBeenCalled();
    expect(one.heard).toEqual([{ do: 'answer', ref: 'd', ok: false, why: 'not-allowed' }]);
  });

  it('takes no height from one that isn’t ready, and then the last one asked for', async () => {
    const calls: unknown[] = [];
    const one = sealed({
      onReady: () => calls.push('ready'),
      onSize: (tall) => calls.push(tall),
    });
    one.hello();
    one.say({ do: 'size', tall: 6000 });
    one.say({ do: 'size', tall: 700 });
    await new Promise((done) => setTimeout(done, 230));
    expect(calls).toEqual([]);
    one.say({ do: 'ready' });
    await settle();
    expect(calls).toEqual(['ready', 700]);
  });
});

describe('a height that keeps jumping', () => {
  const delivered = () => new Promise((done) => setImmediate(() => setImmediate(done)));
  const jump = async (one: ReturnType<typeof sealed>, times: number) => {
    for (let n = 0; n < times; n += 1) {
      one.say({ do: 'size', tall: n % 2 ? 900 - n : 100 + n });
      await delivered();
      vi.advanceTimersByTime(200);
    }
  };
  it('stays at its tallest after ten, until somebody touches it or its width changes', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const onSize = vi.fn();
    const one = sealed({ onSize });
    one.hello();
    one.say({ do: 'ready' });
    await jump(one, 16);
    expect(onSize).toHaveBeenCalledTimes(11);
    expect(onSize).toHaveBeenLastCalledWith(899);
    width = 700;
    await jump(one, 3);
    expect(onSize).toHaveBeenCalledTimes(14);
    expect(onSize).toHaveBeenLastCalledWith(102);
  });
});

describe('what only a person starts', () => {
  const all = (one: ReturnType<typeof sealed>, n = 1) => {
    one.say({ do: 'open', at: 'a' });
    one.say({ do: 'go', to: 'songs' });
    one.say({ do: 'ask', about: { words: 'Is it free?' } });
    one.say({ do: 'take', ref: `t${n}`, file: new Blob(['x']), name: 'a.txt' });
    one.say({ do: 'player', ref: `p${n}`, link: 'https://youtu.be/x', box: [0, 0, 100, 100] });
  };
  const spies = () => ({
    onOpen: vi.fn(),
    onGo: vi.fn(),
    onAsk: vi.fn(),
    onTake: vi.fn(),
    onPlayer: vi.fn(() => ({ play() {}, pause() {}, seek() {}, move() {}, close() {} })),
  });
  const times = (to: ReturnType<typeof spies>) =>
    Object.values(to).map((fn) => fn.mock.calls.length);
  const ready = (to: DoorTo) => {
    const one = sealed(to);
    one.hello();
    one.say({ do: 'ready' });
    return one;
  };

  it('needs a touch in this very element', async () => {
    const to = spies();
    const one = ready(to);
    const other = ready({});
    all(one);
    await settle();
    touchPage();
    all(one);
    await settle();
    other.touch();
    all(one);
    await settle();
    expect(times(to)).toEqual([0, 0, 0, 0, 0]);
    expect(one.heard).toContainEqual({ do: 'answer', ref: 'p1', ok: false, why: 'not-allowed' });
    one.touch();
    all(one);
    await settle();
    expect(times(to)).toEqual([1, 1, 1, 1, 1]);
  });

  it('happens once for one touch', async () => {
    const to = spies();
    const one = ready(to);
    one.touch();
    for (let n = 0; n < 5; n += 1) all(one, n);
    await settle();
    expect(times(to)).toEqual([1, 1, 1, 1, 1]);
    one.touch();
    await settle();
    all(one, 9);
    await settle();
    expect(times(to)).toEqual([2, 2, 2, 2, 2]);
  });

  it('is over after a few seconds, and a further touch in the same frame counts again', async () => {
    const to = spies();
    const one = ready(to);
    one.touch();
    await settle();
    activation = { isActive: false };
    ahead += FRESH;
    all(one);
    await settle();
    expect(times(to)).toEqual([0, 0, 0, 0, 0]);
    // the focus is there already, so only the browser says that somebody touched it again
    activation = { isActive: true };
    all(one);
    all(one);
    await settle();
    expect(times(to)).toEqual([1, 1, 1, 1, 1]);
  });

  it('is heard in an element that keeps the focus to itself while something is dragged', async () => {
    const to = spies();
    const one = ready(to);
    const other = ready({});
    await settle();
    other.touch();
    // a mouse that only hangs over it is no touch, not even while a touch in the page is fresh
    touchPage();
    one.over(true);
    all(one);
    await settle();
    expect(times(to)).toEqual([0, 0, 0, 0, 0]);
    ahead += FRESH;
    all(one);
    await settle();
    expect(times(to)).toEqual([1, 1, 1, 1, 1]);
    // a finger that comes over it has touched it
    touchPage();
    other.over(false);
    ahead += FRESH;
    one.over(false);
    all(one);
    await settle();
    expect(times(to)).toEqual([2, 2, 2, 2, 2]);
  });

  it('is a key too, for somebody who goes from element to element with Tab', async () => {
    const to = spies();
    const one = ready({});
    const next = ready(to);
    await settle();
    // Tab leads into the first one, then, unheard, into the next
    activation = { isActive: true };
    window.dispatchEvent(Object.assign(new Event('keydown'), { key: 'Tab' }));
    page.activeElement = one.frame;
    window.dispatchEvent(new Event('blur'));
    page.activeElement = next.frame;
    all(next);
    await settle();
    expect(times(to)).toEqual([1, 1, 1, 1, 1]);
  });

  it('is nothing before it is ready: the still stands over it', async () => {
    const to = spies();
    const one = sealed(to);
    one.hello();
    one.touch();
    all(one);
    await settle();
    expect(times(to)).toEqual([0, 0, 0, 0, 0]);
  });

  it('sounds only after a touch, however long ago', async () => {
    const onSound = vi.fn();
    const one = ready({ onSound });
    one.say({ do: 'sound', on: true });
    await settle();
    expect(onSound).not.toHaveBeenCalled();
    one.touch();
    activation = { isActive: false };
    one.say({ do: 'sound', on: true });
    await settle();
    expect(onSound.mock.calls).toEqual([[true]]);
  });

  it('hands out only files we know by their ending', async () => {
    const onTake = vi.fn();
    const one = ready({ onTake });
    one.touch();
    for (const name of ['a.svg', 'a.html', 'a'])
      one.say({ do: 'take', ref: name, file: new Blob(['x'], { type: 'image/png' }), name });
    await settle();
    expect(onTake).not.toHaveBeenCalled();
    expect(one.heard).toHaveLength(3);
  });

  it('draws a player inside its own frame only', async () => {
    const move = vi.fn();
    const onPlayer = vi.fn(() => ({ play() {}, pause() {}, seek() {}, move, close() {} }));
    const one = ready({ onPlayer });
    one.touch();
    const link = 'https://youtu.be/x';
    one.say({ do: 'player', ref: 1, link, box: [500, 0, 100, 100] });
    one.say({ do: 'player', ref: 2, link, box: [-5000, -5000, 1e9, 1e9] });
    await settle();
    expect(onPlayer.mock.calls).toEqual([[link, [0, 0, 390.4, 600], expect.any(Function)]]);
    expect(one.heard).toEqual([
      { do: 'answer', ref: 1, ok: false, why: 'not-allowed' },
      { do: 'answer', ref: 2, ok: true, id: 'p1' },
    ]);
    one.say({ do: 'player-do', id: 'p1', act: 'move', box: [10, 550, 100, 100] });
    one.say({ do: 'player-do', id: 'p1', act: 'move', box: [10, 900, 100, 100] });
    await settle();
    expect(move.mock.calls).toEqual([[[10, 550, 100, 50]]]);
  });
});

describe('what a message means', () => {
  it('goes to a page of this page only', async () => {
    const onGo = vi.fn();
    const one = sealed({ onGo });
    one.hello();
    one.say({ do: 'ready' });
    one.touch();
    for (const to of ['javascript:alert(1)', '../settings', 'Songs', '', 'x'.repeat(41)])
      one.say({ do: 'go', to });
    await settle();
    expect(onGo).not.toHaveBeenCalled();
    one.say({ do: 'go', to: 'my-songs-2' });
    await settle();
    expect(onGo.mock.calls).toEqual([['my-songs-2']]);
  });

  it('names a place inside the element, in the full view only', async () => {
    const onAt = vi.fn();
    const front = sealed({ onAt });
    front.hello();
    front.say({ do: 'at', at: 'track/3' });
    await settle();
    expect(onAt).not.toHaveBeenCalled();
    const full = sealed({ onAt }, { view: 'full' });
    full.hello();
    const bad = ['../../settings', 'a//b', '/a', 'https:x', 'a?b', 'a#b', '%2e%2e/a', 'a\\b'];
    for (const at of bad) full.say({ do: 'at', at });
    for (const at of ['track/3', 'line/12/4', 'the blue one', '']) full.say({ do: 'at', at });
    await settle();
    expect(onAt.mock.calls.map(([at]) => at)).toEqual(['track/3', 'line/12/4', 'the blue one', '']);
  });

  it('isn’t told the place it has just named itself', async () => {
    const one = sealed({}, { view: 'full' });
    one.hello();
    one.say({ do: 'at', at: 'track/3' });
    await settle();
    one.door.at('track/3');
    one.door.at('track/2');
    await settle();
    expect(one.heard).toEqual([{ do: 'at', at: 'track/2' }]);
  });

  it('pins only one of its own pictures to a question', async () => {
    const file = (sort: 'cut' | 'ink' | 'sound', id: string) => ({
      id,
      sort,
      bytes: 1,
      url: `https://hrizzup.test/files/${id}/2000`,
    });
    const files = {
      f_aaaaaaaaaaaaaaaa: file('cut', 'f_aaaaaaaaaaaaaaaa'),
      f_bbbbbbbbbbbbbbbb: file('ink', 'f_bbbbbbbbbbbbbbbb'),
      f_cccccccccccccccc: file('sound', 'f_cccccccccccccccc'),
    };
    const seen: object[] = [];
    const one = sealed({ onAsk: (about) => seen.push(about) }, { files });
    one.hello();
    one.say({ do: 'ready' });
    for (const [picture, kept] of [
      ['f_aaaaaaaaaaaaaaaa', 'f_aaaaaaaaaaaaaaaa'],
      [files.f_bbbbbbbbbbbbbbbb.url, files.f_bbbbbbbbbbbbbbbb.url],
      ['pic/bowl.webp', `${start.home}pic/bowl.webp`],
      ['f_cccccccccccccccc', undefined],
      ['f_dddddddddddddddd', undefined],
      ['https://evil.example/t.gif', undefined],
      ['a/../../../mo', undefined],
      ['data:image/svg+xml,x', undefined],
    ] as const) {
      one.touch();
      await settle();
      one.say({ do: 'ask', about: { title: 'The bowl', picture } });
      await settle();
      // the question itself always gets through
      expect(seen.pop(), picture).toEqual({ title: 'The bowl', ...(kept && { picture: kept }) });
    }
  });

  it('lets an element change the page on its owner’s own screen only', async () => {
    const onChange = vi.fn(async () => ({ ok: true }) as const);
    const visitor = sealed({ onChange });
    visitor.hello();
    visitor.say({ do: 'change', ref: 'a', set: { 'words/title': 'mine now' } });
    await settle();
    expect(onChange).not.toHaveBeenCalled();
    expect(visitor.heard).toContainEqual({ do: 'answer', ref: 'a', ok: false, why: 'not-allowed' });

    const owner = sealed({ onChange }, { mode: 'edit' });
    owner.hello();
    expect(owner.start).toMatchObject({ me: { owner: true } });
    owner.say({ do: 'change', ref: 'b', set: { 'words/title': 'better' }, says: 'the title' });
    await settle();
    expect(onChange).toHaveBeenCalledWith({ 'words/title': 'better' }, 'the title');
    expect(owner.heard).toContainEqual({ do: 'answer', ref: 'b', ok: true });
  });

  it('ends one that floods it', async () => {
    const onFail = vi.fn();
    const one = sealed({ onFail });
    one.hello();
    for (let n = 0; n < 400; n += 1) one.say({ do: 'size', tall: n });
    await settle();
    expect(onFail.mock.calls).toEqual([['flood']]);
  });

  it('ends one that floods it through the window, whatever it says there', () => {
    const onFail = vi.fn();
    const one = sealed({ onFail });
    one.hello();
    for (let n = 0; n < 400; n += 1) one.speak(n);
    expect(onFail.mock.calls).toEqual([['flood']]);
    const quiet = sealed({ onFail });
    for (let n = 0; n < 400; n += 1) quiet.speak({ hz: 1, do: 'hello' }, {});
    expect(onFail).toHaveBeenCalledTimes(1);
  });

  it('gives up on one that never says hello', () => {
    vi.useFakeTimers();
    const onFail = vi.fn();
    sealed({ onFail });
    vi.advanceTimersByTime(PATIENCE - 1);
    expect(onFail).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(onFail.mock.calls).toEqual([['slow']]);
  });

  it('gives up sooner on one that has been told and doesn’t get ready, but not in a hidden tab', () => {
    vi.useFakeTimers();
    const [core, small] = [vi.fn(), vi.fn()];
    sealed({ onFail: core }).hello();
    sealed({ onFail: small }, {}, SOON.small).hello();
    vi.advanceTimersByTime(SOON.core);
    expect([core.mock.calls, small.mock.calls]).toEqual([[['slow']], []]);
    page.hidden = true;
    vi.advanceTimersByTime(SOON.small);
    expect(small).not.toHaveBeenCalled();
    page.hidden = false;
    vi.advanceTimersByTime(SOON.small);
    expect(small.mock.calls).toEqual([['slow']]);
  });

  it('asks what lies under a point, and doesn’t wait for ever', async () => {
    const one = sealed({});
    expect(await one.door.spot(1, 1)).toBeNull();
    one.hello();
    const asked = one.door.spot(20, 30);
    await settle();
    const question = one.heard.find((message) => message.do === 'spot');
    expect(question).toMatchObject({ x: 20, y: 30 });
    one.say({ do: 'spot-is', ref: question?.ref, at: 'words/title', box: [1, 2, 3, 4] });
    expect(await asked).toEqual({ at: 'words/title', box: [1, 2, 3, 4] });
    expect(await one.door.spot(1, 1)).toBeNull();
  });
});
