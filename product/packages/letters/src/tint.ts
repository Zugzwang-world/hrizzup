/** Lighter (up to 1) or darker (down to -1), by hand's measure: the shading of a painted letter, not a colour of the page. */
export function tint(colour: string, by: number): string {
  const n = Number.parseInt(colour.slice(1), 16);
  const one = (shift: number) => {
    const v = (n >> shift) & 255;
    const to = by < 0 ? v * (1 + by) : v + (255 - v) * by;
    return Math.round(Math.max(0, Math.min(255, to)))
      .toString(16)
      .padStart(2, '0');
  };
  return `#${one(16)}${one(8)}${one(0)}`;
}

/** How light a colour is to the eye, 0 to 1. */
export function lightness(colour: string): number {
  const n = Number.parseInt(colour.slice(1), 16);
  return (((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114) / 255;
}

/** How far two colours stand apart, 1 to 21, measured as the readable-text check measures it. */
export function apart(a: string, b: string): number {
  const light = (colour: string) => {
    const n = Number.parseInt(colour.slice(1), 16);
    const one = (shift: number) => {
      const c = ((n >> shift) & 255) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * one(16) + 0.7152 * one(8) + 0.0722 * one(0);
  };
  const [x, y] = [light(a), light(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
