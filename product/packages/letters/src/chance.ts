/** The same numbers for the same place every time, so a title looks the same on the server, in the browser and in print. */
export function chance(x: number, y: number, seed: number): number {
  let h =
    Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** A short name made out of any text: two different drawings on one page never share the names of their parts. */
export function nameOf(text: string): string {
  let a = 0x811c9dc5;
  let b = 0x1000193;
  for (let i = 0; i < text.length; i++) {
    a = Math.imul(a ^ text.charCodeAt(i), 16777619);
    b = Math.imul(b ^ text.charCodeAt(text.length - 1 - i), 2246822519);
  }
  return `l${(a >>> 0).toString(36)}${(b >>> 0).toString(36)}`;
}
