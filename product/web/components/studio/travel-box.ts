import type { Ready } from './photos.ts';

/** The files that are still on their way, kept in this browser so that closing the studio loses none of them. */
export type TravelBox = {
  all(page: string): Promise<Ready[]>;
  keep(page: string, one: Ready): Promise<void>;
  drop(page: string, file: string): Promise<void>;
};

/** Kept as bytes: Safari keeps no `Blob` in a private window, and then whatever hadn't arrived was gone with the screen. */
type Kept = { facts: Ready['facts']; bytes: ArrayBuffer; type: string };

const nothing: TravelBox = {
  all: async () => [],
  keep: async () => undefined,
  drop: async () => undefined,
};

const done = <T>(request: IDBRequest<T>): Promise<T> =>
  new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

function inBrowser(): TravelBox {
  let opened: Promise<IDBDatabase | null> | undefined;
  const open = () => {
    opened ??= (async () => {
      try {
        const request = indexedDB.open('hz-files', 1);
        request.onupgradeneeded = () => void request.result.createObjectStore('files');
        return await done(request);
      } catch {
        return null;
      }
    })();
    return opened;
  };
  /** A full disk or a private window keeps nothing: the photo travels all the same, as long as the studio is open. */
  async function use<T>(
    mode: IDBTransactionMode,
    work: (store: IDBObjectStore) => Promise<T>,
    otherwise: T,
  ): Promise<T> {
    try {
      const database = await open();
      if (!database) return otherwise;
      return await work(database.transaction('files', mode).objectStore('files'));
    } catch {
      return otherwise;
    }
  }
  return {
    all: async (page) => {
      const kept = await use(
        'readonly',
        (store) => done<(Kept | Ready)[]>(store.getAll(IDBKeyRange.bound([page], [page, []]))),
        [],
      );
      return kept.map((one) =>
        'blob' in one ? one : { facts: one.facts, blob: new Blob([one.bytes], { type: one.type }) },
      );
    },
    keep: async (page, { facts, blob }) => {
      const bytes = await blob.arrayBuffer().catch(() => null);
      if (!bytes) return;
      const one: Kept = { facts, bytes, type: blob.type };
      await use(
        'readwrite',
        async (store) => void (await done(store.put(one, [page, facts.id]))),
        undefined,
      );
    },
    drop: (page, file) =>
      use('readwrite', async (store) => void (await done(store.delete([page, file]))), undefined),
  };
}

let box: TravelBox | undefined;

export function travelBox(): TravelBox {
  box ??= typeof indexedDB === 'undefined' ? nothing : inBrowser();
  return box;
}
