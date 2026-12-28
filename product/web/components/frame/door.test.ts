import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { type Door, type DoorStart, type DoorTo, openDoor, PATIENCE } from './door.ts';

/** The sealed frame's side, played by the test: it says hello, gets its port, and then says whatever it likes. */
const start: DoorStart = {
  mode: 'show',
  view: 'front',
  who: { name: 'Mo' },
  fill: { words: { title: 'Hello' } },
  look: {},
  files: {},
  page: { light: 'day', ground: '#fff', ink: '#111', colours: [] },
};
const settle = () => new Promise((done) => setTimeout(done, 15));

let doors: Door[] = [];
let activation = { isActive: true, hasBeenActive: true };

function sealed(to: DoorTo, over: Partial<DoorStart> = {}) {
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
    getBoundingClientRect: () => ({ width: 390.4, height: 600 }),
    addEventListener: (_: string, fn: () => void) => loads.add(fn),
    removeEventListener: (_: string, fn: () => void) => loads.delete(fn),
  } as unknown as HTMLIFrameElement;
  const door = openDoor(frame, { ...start, ...over }, to);
  doors.push(door);
  return {
    door,
    heard,
    load: () => {
      for (const fn of loads) fn();
    },
    hello(source: unknown = contentWindow) {
      const event = new Event('message') as Event & { data: unknown; source: unknown };
      Object.assign(event, { data: { hz: 1, do: 'hello' }, source });
      window.dispatchEvent(event);
    },
    get start() {
      return inside.posted?.message;
    },
    say: (message: unknown) => inside.posted?.port.postMessage(message),
  };
}

beforeEach(() => {
  activation = { isActive: true, hasBeenActive: true };
  vi.stubGlobal('window', new EventTarget());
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
  vi.unstubAllGlobals();
});

describe('the door', () => {
  it('answers a hello from its own frame only, once, with everything the element needs', () => {
    const one = sealed({ onAsk() {} });
    one.hello({});
    expect(one.start).toBeUndefined();
    one.hello();
    const first = one.start;
    expect(first).toMatchObject({
      hz: 1,
      do: 'start',
      mode: 'show',
      fill: start.fill,
      me: { owner: false },
      room: { wide: 390, tall: 600, touch: false, calm: false },
      can: ['ask', 'doc', 'take'],
    });
    one.hello();
    expect(one.start).toBe(first);
  });

  it('hands over what changed before the frame was there', () => {
    const one = sealed({});
    one.door.now({ ...start, fill: { words: { title: 'Later' } } });
    one.hello();
    expect(one.start).toMatchObject({ fill: { words: { title: 'Later' } } });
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
    await new Promise((done) => setTimeout(done, 220));
    expect(onSize.mock.calls).toEqual([[6000]]);
    expect(onAsk).not.toHaveBeenCalled();
    expect(onKeep.mock.calls).toEqual([[{ page: 4 }]]);
    expect(onReady).toHaveBeenCalledTimes(1);
  });

  it('opens, goes and asks only once somebody has touched the page', async () => {
    const to = { onOpen: vi.fn(), onGo: vi.fn(), onAsk: vi.fn(), onTake: vi.fn() };
    const one = sealed(to);
    one.hello();
    const all = () => {
      one.say({ do: 'open', at: 'a' });
      one.say({ do: 'go', to: 'songs' });
      one.say({ do: 'ask', about: { words: 'Is it free?' } });
      one.say({ do: 'take', ref: 1, file: new Blob(['x']), name: 'a.txt' });
    };
    activation = { isActive: false, hasBeenActive: false };
    all();
    await settle();
    for (const fn of Object.values(to)) expect(fn).not.toHaveBeenCalled();
    activation = { isActive: false, hasBeenActive: true };
    all();
    await settle();
    expect(to.onAsk).toHaveBeenCalledWith({ words: 'Is it free?' });
    expect(to.onTake).not.toHaveBeenCalled();
    activation = { isActive: true, hasBeenActive: true };
    all();
    await settle();
    expect(to.onTake).toHaveBeenCalledTimes(1);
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

  it('ends one that goes somewhere else', () => {
    const onFail = vi.fn();
    const one = sealed({ onFail });
    one.load();
    expect(onFail).not.toHaveBeenCalled();
    one.load();
    expect(onFail.mock.calls).toEqual([['left']]);
  });

  it('gives up on one that never gets ready', () => {
    vi.useFakeTimers();
    const onFail = vi.fn();
    sealed({ onFail });
    vi.advanceTimersByTime(PATIENCE - 1);
    expect(onFail).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(onFail.mock.calls).toEqual([['slow']]);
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
