/** Lets this phone keep a copy of the studio's screens (`public/studio-copy.js`), so they open without a connection too. */
export async function copyHere(): Promise<void> {
  // While the site is being built on one's own machine, an old copy would only be in the way.
  if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
  const isKept = Boolean(navigator.serviceWorker.controller) && openedHere();
  await navigator.serviceWorker.register('/studio-copy.js', { scope: '/studio' });
  if (isKept) return;
  const { active } = await navigator.serviceWorker.ready;
  active?.postMessage({ keep: window.location.href });
}

/** Whether the browser fetched this very screen as a page of its own: then its copy was made on the way. */
const openedHere = () =>
  performance.getEntriesByType('navigation')[0]?.name === window.location.href;
