/**
 * What an element remembers for this visitor (the volume, page 4): 4 KB, in their own browser, never sent anywhere. It belongs to
 * one element of one thing on one page: a thing keeps its id when a page is copied, or when another element takes its place.
 */
export type Place = { readonly page: string; readonly thing: string; readonly element: string };

const at = ({ page, thing, element }: Place) =>
  `hz:kept:${encodeURIComponent(page)}:${thing}:${element}`;

export function keptOf(place: Place): unknown {
  try {
    const text = localStorage.getItem(at(place));
    return text ? JSON.parse(text) : null;
  } catch {
    return null;
  }
}

export function keep(place: Place, what: unknown): void {
  try {
    localStorage.setItem(at(place), JSON.stringify(what));
  } catch {
    // a full or closed store only means that it forgets
  }
}
