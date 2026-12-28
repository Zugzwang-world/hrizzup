const PAUSES = [400, 1_500];

const back = () =>
  new Promise<void>((done) => window.addEventListener('online', () => done(), { once: true }));

/**
 * Fetches a part of the studio that comes later. Without a connection it waits until there is one, so what somebody opened in a tunnel
 * opens by itself at its end; a short fault is tried again. Only what still doesn't come then fails, a build that has gone for one.
 */
export async function patient<T>(load: () => Promise<T>): Promise<T> {
  for (let tried = 0; ; ) {
    try {
      return await load();
    } catch (error) {
      if (!navigator.onLine) await back();
      else if (tried === PAUSES.length) throw error;
      else {
        const pause = PAUSES[tried];
        tried += 1;
        await new Promise((on) => setTimeout(on, pause));
      }
    }
  }
}
