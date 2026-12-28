/** What somebody was looking at when they began to write: the line or the thing in the middle of the window, by its own words. */
export function aboutOf(sheet: Element | null, but: string): string | null {
  if (!sheet) return null;
  const middle = window.innerHeight / 2;
  const across = (node: Element) => {
    const { top, bottom, height } = node.getBoundingClientRect();
    return height > 0 && top <= middle && bottom >= middle;
  };
  const named = (node: Element | undefined): string | null => {
    // A title in made letters says its words once, before its drawing.
    const title = node?.querySelector('h1, h2, h3');
    const said = title?.firstElementChild ?? title ?? node?.querySelector('figcaption, p');
    const text = said?.textContent?.replace(/\s+/g, ' ').trim();
    if (!text || text === but) return null;
    return text.length > 60 ? `${text.slice(0, 59).trimEnd()}…` : text;
  };
  return (
    named([...sheet.querySelectorAll('[data-item]')].find(across)) ??
    named([...sheet.querySelectorAll('[data-thing]')].find(across))
  );
}
