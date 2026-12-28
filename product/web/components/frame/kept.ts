/** What an element remembers for this visitor (the volume, page 4): 4 KB, in their own browser, never sent anywhere. */
const at = (thing: string) => `hz:kept:${thing}`;

export function keptOf(thing: string): unknown {
  try {
    const text = localStorage.getItem(at(thing));
    return text ? JSON.parse(text) : null;
  } catch {
    return null;
  }
}

export function keep(thing: string, what: unknown): void {
  try {
    localStorage.setItem(at(thing), JSON.stringify(what));
  } catch {
    // a full or closed store only means that it forgets
  }
}
