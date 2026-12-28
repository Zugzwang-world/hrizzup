import type { Files, Page, Step } from '@hrizzup/page';
import type { StepIn } from './steps.ts';

/** A step that hasn't reached the server, and its place in the queue. */
export type Unsent = StepIn & { order: number };

/** What this phone keeps of a page: the server's last answer, for opening without a connection. */
export type Kept = { rev: number; page: Page; steps: Step[]; files: Files };

/**
 * This phone's own copy. Every unsent step is kept by itself, so two tabs with one page never write over each other's; sending one
 * twice does no harm.
 */
export type DraftBox = {
  page(id: string): Promise<Kept | undefined>;
  keep(id: string, kept: Kept): Promise<void>;
  unsent(id: string): Promise<Unsent[]>;
  add(id: string, step: Unsent): Promise<void>;
  drop(id: string, steps: readonly Unsent[]): Promise<void>;
};

/** Kept only as long as this page is open. For tests, and for a browser that lets us keep nothing. */
export function memoryBox(): DraftBox {
  const pages = new Map<string, Kept>();
  const steps = new Map<string, Map<string, Unsent>>();
  const of = (id: string) => {
    const found = steps.get(id) ?? new Map<string, Unsent>();
    steps.set(id, found);
    return found;
  };
  return {
    page: async (id) => pages.get(id),
    keep: async (id, kept) => void pages.set(id, kept),
    unsent: async (id) => [...of(id).values()].sort((a, b) => a.order - b.order),
    add: async (id, step) => void of(id).set(step.ref, step),
    drop: async (id, gone) => {
      for (const step of gone) of(id).delete(step.ref);
    },
  };
}

const done = <T>(request: IDBRequest<T>): Promise<T> =>
  new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

/**
 * A window that closes has no moment left for the browser's database. What is changed in its last instant (somebody was still writing)
 * is written down here first, which is done at once, and found again when the page is opened next.
 */
const left = (id: string) => `hz-left ${id}`;
function leftHere(id: string): Unsent[] {
  try {
    const kept: unknown = JSON.parse(localStorage.getItem(left(id)) ?? '[]');
    return Array.isArray(kept) ? (kept as Unsent[]) : [];
  } catch {
    return [];
  }
}
function leave(id: string, steps: readonly Unsent[]): void {
  try {
    if (steps.length > 0) localStorage.setItem(left(id), JSON.stringify(steps));
    else localStorage.removeItem(left(id));
  } catch {
    // Too much, or a browser that keeps nothing: the database may still make it.
  }
}

/** The browser's own database. Where it can't be opened (a private window can refuse), memory takes its place. */
export function browserBox(): DraftBox {
  const instead = memoryBox();
  let closes = false;
  if (typeof window !== 'undefined') {
    // Before anybody else hears of it, so what they still write down then is caught.
    window.addEventListener('pagehide', () => (closes = true), { capture: true });
    window.addEventListener('pageshow', () => (closes = false), { capture: true });
  }
  let opened: Promise<IDBDatabase | null> | undefined;
  const open = () => {
    opened ??= (async () => {
      try {
        const request = indexedDB.open('hz-studio', 1);
        request.onupgradeneeded = () => {
          request.result.createObjectStore('pages');
          request.result.createObjectStore('steps');
        };
        return await done(request);
      } catch {
        return null;
      }
    })();
    return opened;
  };
  async function use<T>(
    store: 'pages' | 'steps',
    mode: IDBTransactionMode,
    work: (store: IDBObjectStore) => Promise<T>,
    otherwise: () => Promise<T>,
  ): Promise<T> {
    const database = await open();
    if (!database) return otherwise();
    try {
      return await work(database.transaction(store, mode).objectStore(store));
    } catch {
      return otherwise();
    }
  }
  // Keys are `[page, order, ref]`, so one page's steps come back together and in their order.
  const key = (id: string, step: Unsent) => [id, step.order, step.ref];
  const put = (id: string, step: Unsent) =>
    use(
      'steps',
      'readwrite',
      async (store) => void (await done(store.put(step, key(id, step)))),
      () => instead.add(id, step),
    );
  return {
    page: (id) =>
      use(
        'pages',
        'readonly',
        (store) => done(store.get(id)),
        () => instead.page(id),
      ),
    keep: (id, kept) =>
      use(
        'pages',
        'readwrite',
        async (store) => void (await done(store.put(kept, id))),
        () => instead.keep(id, kept),
      ),
    unsent: async (id) => {
      const kept = await use<Unsent[]>(
        'steps',
        'readonly',
        (store) => done(store.getAll(IDBKeyRange.bound([id], [id, []]))),
        () => instead.unsent(id),
      );
      const late = leftHere(id).filter((one) => !kept.some((it) => it.ref === one.ref));
      await Promise.all(late.map((step) => put(id, step)));
      leave(id, []);
      return [...kept, ...late].sort((a, b) => a.order - b.order);
    },
    add: async (id, step) => {
      const isLast = closes || (typeof document !== 'undefined' && document.hidden);
      if (isLast) leave(id, [...leftHere(id), step]);
      await put(id, step);
      if (isLast)
        leave(
          id,
          leftHere(id).filter((one) => one.ref !== step.ref),
        );
    },
    drop: (id, gone) =>
      use(
        'steps',
        'readwrite',
        async (store) =>
          void (await Promise.all(gone.map((step) => done(store.delete(key(id, step)))))),
        () => instead.drop(id, gone),
      ),
  };
}
