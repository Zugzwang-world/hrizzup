/** Where a browser keeps which tips somebody has understood, and what the page says when one more is. */
export const TIPS = 'hz-tips';

function seen(): string[] {
  try {
    const kept: unknown = JSON.parse(localStorage.getItem(TIPS) ?? '[]');
    return Array.isArray(kept) ? kept.filter((one) => typeof one === 'string') : [];
  } catch {
    return [];
  }
}

/** Whether a tip was understood on this phone before. For the lines that stand somewhere else than in a `Tip`. */
export const knowsTip = (id: string): boolean => seen().includes(id);

/** Marks a tip as understood, for instance because somebody has just done what it says. */
export function forgetTip(id: string): void {
  try {
    localStorage.setItem(TIPS, JSON.stringify([...new Set([...seen(), id])]));
  } catch {
    // A browser that keeps nothing shows the tip again next time.
  }
  window.dispatchEvent(new CustomEvent(TIPS, { detail: id }));
}
